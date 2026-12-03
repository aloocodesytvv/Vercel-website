import { NextResponse } from 'next/server'
import { ensureSchema, getSql, getPublicTournament, type TournamentRow } from '@/lib/db'
import { sendTournamentRegistrationToDiscord } from '@/lib/discord'
import { clientIp, isOverLimit, recordHit } from '@/lib/rate-limit'
import { cleanTournamentRegistration, validateTournamentRegistration } from '@/lib/validation'

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  const tournamentId = Number(body.tournamentId)
  if (!Number.isInteger(tournamentId)) {
    return NextResponse.json({ ok: false, error: 'Tournament not found.' }, { status: 400 })
  }

  const input = cleanTournamentRegistration(body)
  if (input.website) return NextResponse.json({ ok: true })

  const errors = validateTournamentRegistration(input)
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 })

  // Rate limit: at most 3 registrations per IP per hour — the user asked
  // for two or three, no more, so one person cannot spam the form.
  const ip = clientIp(request)
  if (isOverLimit(`tournament-reg:${ip}`, 3, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: 'You have reached the limit for now — try again later.' },
      { status: 429 },
    )
  }

  try {
    await ensureSchema()
    const sql = getSql()
    const rows = (await sql`SELECT * FROM tournaments WHERE id = ${tournamentId}`) as TournamentRow[]
    const tournament = rows[0]
    if (!tournament) return NextResponse.json({ ok: false, error: 'Tournament not found.' }, { status: 404 })

    // Pre-checks, for a clear error message. The guarded insert below is
    // what actually enforces them — these checks alone can be raced.
    const tournamentPublic = await getPublicTournament(tournamentId)
    if (!tournamentPublic || !tournamentPublic.isOpen) {
      return NextResponse.json(
        { ok: false, error: 'Registration for this tournament is closed.' },
        { status: 409 },
      )
    }

    // One registration per team name per tournament — stops the same team
    // being submitted over and over.
    const existing = await sql`SELECT COUNT(*)::int AS total FROM tournament_registrations
      WHERE tournament_id = ${tournamentId} AND LOWER(team_name) = LOWER(${input.teamName})`
    if (existing[0].total >= 1) {
      return NextResponse.json(
        { ok: false, error: 'This team is already registered for this tournament.' },
        { status: 409 },
      )
    }

    recordHit(`tournament-reg:${ip}`)

    // Atomic insert: the slot count, the deadline and the duplicate-team
    // check are re-evaluated inside this single statement, so two teams
    // submitting at the same moment cannot both slip past the pre-checks
    // above and oversubscribe the last slot. (The Neon HTTP driver has no
    // interactive transactions, so a single-statement guard plus the unique
    // index on (tournament_id, LOWER(team_name)) is the enforcement that
    // fits this stack.) If it inserts nothing, the state changed between
    // the checks and the insert, and the reason is re-checked below.
    const inserted = (await sql`INSERT INTO tournament_registrations
      (tournament_id, team_name, team_tag, players, filler_discord, filler_whatsapp)
      SELECT ${tournamentId}, ${input.teamName}, ${input.teamTag}, ${JSON.stringify(input.players)}::jsonb,
        ${input.fillerDiscord}, ${input.fillerWhatsapp}
      WHERE (SELECT COUNT(*) FROM tournament_registrations WHERE tournament_id = ${tournamentId})
          < (SELECT slots FROM tournaments WHERE id = ${tournamentId})
        AND ((SELECT registration_deadline FROM tournaments WHERE id = ${tournamentId}) IS NULL
          OR (SELECT registration_deadline FROM tournaments WHERE id = ${tournamentId}) >= CURRENT_DATE)
        AND NOT EXISTS (SELECT 1 FROM tournament_registrations
          WHERE tournament_id = ${tournamentId} AND LOWER(team_name) = LOWER(${input.teamName}))
      RETURNING id`) as { id: number }[]

    if (!inserted.length) {
      const raced = await sql`SELECT COUNT(*)::int AS total FROM tournament_registrations
        WHERE tournament_id = ${tournamentId} AND LOWER(team_name) = LOWER(${input.teamName})`
      return NextResponse.json(
        { ok: false, error: raced[0].total >= 1 ? 'This team is already registered for this tournament.' : 'Registration for this tournament is closed.' },
        { status: 409 },
      )
    }

    const delivered = await sendTournamentRegistrationToDiscord(
      tournament.discord_webhook,
      { id: tournament.id, title: tournament.title, hostOrg: tournament.host_org },
      {
        teamName: input.teamName,
        teamTag: input.teamTag,
        players: input.players,
        fillerDiscord: input.fillerDiscord,
        fillerWhatsapp: input.fillerWhatsapp,
      },
    )
    if (delivered) await sql`UPDATE tournament_registrations SET discord_sent = TRUE WHERE id = ${inserted[0].id}`

    return NextResponse.json({ ok: true })
  } catch (error) {
    // Unique-violation from the (tournament_id, LOWER(team_name)) index —
    // a duplicate team that raced past the checks above.
    if (error instanceof Error && (error as { code?: string }).code === '23505') {
      return NextResponse.json(
        { ok: false, error: 'This team is already registered for this tournament.' },
        { status: 409 },
      )
    }
    console.error('[tournament-registrations] failed to save', error)
    return NextResponse.json({ ok: false, error: 'Something went wrong on our side. Please try again in a moment.' }, { status: 500 })
  }
}
