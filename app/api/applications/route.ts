import { NextResponse } from 'next/server'
import { ensureSchema, getSql, trackingCode, type ApplicationRow } from '@/lib/db'
import { sendApplicationToDiscord } from '@/lib/discord'
import { clientIp, isOverLimit, recordHit } from '@/lib/rate-limit'
import { cleanApplication, validateApplication } from '@/lib/validation'

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  const input = cleanApplication(body)
  if (input.website) return NextResponse.json({ ok: true, code: 'AW-RECEIVED' })

  const errors = validateApplication(input)
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 })

  // Rate limit: at most 5 applications per IP per hour — the board already
  // has this lock, the applications form had none, so one script rotating
  // emails could submit forever (each one = a DB row + a Discord embed).
  const ip = clientIp(request)
  if (isOverLimit(`applications:${ip}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: 'You have sent several applications recently. Please wait a little before sending another.' }, { status: 429 })
  }
  recordHit(`applications:${ip}`)

  try {
    await ensureSchema()
    const sql = getSql()

    const roleKey = input.track === 'staff' ? input.staffRole : input.role
    const recent = await sql`SELECT id FROM applications
      WHERE email = ${input.email} AND role = ${roleKey} AND track = ${input.track} AND created_at > NOW() - INTERVAL '24 hours' LIMIT 1`
    if (recent.length) {
      return NextResponse.json(
        { ok: false, error: 'We already received an application from this email for that role in the last 24 hours.' },
        { status: 409 },
      )
    }

    const code = trackingCode(input.track)
    const rows = (await sql`INSERT INTO applications
      (code, track, role, name, email, discord, age, ign, game_id, server_id, rank, main_heroes, experience, availability, timezone, links, message,
       staff_role, portfolio, tools, hours, past_teams, pitch, flex_lane, shotcalling, trial_day, trial_time, gender)
      VALUES (${code}, ${input.track}, ${roleKey}, ${input.name}, ${input.email}, ${input.discord}, ${Number(input.age)}, ${input.ign}, ${input.gameId},
        ${input.serverId}, ${input.rank}, ${input.mainHeroes}, ${input.experience}, ${input.availability}, ${input.timezone}, ${input.links}, ${input.message},
        ${input.staffRole}, ${input.portfolio}, ${input.tools}, ${input.hours}, ${input.pastTeams}, ${input.pitch}, ${input.flexLane}, ${input.shotcalling},
        ${input.trialDay}, ${input.trialTime}, ${input.gender})
      RETURNING *`) as ApplicationRow[]

    const saved = rows[0]
    const delivered = await sendApplicationToDiscord(saved)
    if (delivered) await sql`UPDATE applications SET discord_sent = TRUE WHERE id = ${saved.id}`

    return NextResponse.json({ ok: true, code })
  } catch (error) {
    console.error('[applications] failed', error)
    return NextResponse.json({ ok: false, error: 'Something went wrong on our side. Please try again in a moment.' }, { status: 500 })
  }
}
