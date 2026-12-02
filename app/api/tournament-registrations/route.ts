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

    const saved = (await sql`INSERT INTO tournament_registrations
      (tournament_id, team_name, team_tag, players, filler_discord, filler_whatsapp)
      VALUES (${tournamentId}, ${input.teamName}, ${input.teamTag}, ${JSON.stringify(input.players)}::jsonb,
        ${input.fillerDiscord}, ${input.fillerWhatsapp})
      RETURNING id`) as { id: number }[]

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
    if (delivered) await sql`UPDATE tournament_registrations SET discord_sent = TRUE WHERE id = ${saved[0].id}`

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[tournament-registrations] failed to save', error)
    return NextResponse.json({ ok: false, error: 'Something went wrong on our side. Please try again in a moment.' }, { status: 500 })
  }
}
