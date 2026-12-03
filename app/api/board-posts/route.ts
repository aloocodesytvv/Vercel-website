import { NextResponse } from 'next/server'
import { boardBannerFor } from '@/lib/site'
import { ensureSchema, getSql, toPublicBoardPost, type BoardPostRow } from '@/lib/db'
import { sendBoardPostToDiscord } from '@/lib/discord'
import { clientIp, isOverLimit, recordHit } from '@/lib/rate-limit'
import { cleanBoardPost, validateBoardPost } from '@/lib/validation'

export async function GET(request: Request) {
  // Generous limit — 60 requests per minute per IP. A real visitor never
  // gets near it, but without any limit this route (a function invocation +
  // a DB query on every call) is the cheapest thing to hammer to burn the
  // free monthly allowances.
  const ip = clientIp(request)
  if (isOverLimit(`board-get:${ip}`, 60, 60 * 1000)) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please wait a moment.' }, { status: 429 })
  }
  const params = new URL(request.url).searchParams
  const category = params.get('category') ?? ''
  const featuredOnly = params.get('featured') === '1'
  try {
    await ensureSchema()
    const sql = getSql()
    const rows = (await sql`SELECT * FROM board_posts
      WHERE status = 'approved'
        AND (${category} = '' OR category = ${category})
        AND (${featuredOnly ? 1 : 0} = 0 OR (featured_days > 0 AND (featured_until IS NULL OR featured_until > NOW())))
      ORDER BY (CASE WHEN featured_days > 0 AND (featured_until IS NULL OR featured_until > NOW()) THEN 1 ELSE 0 END) DESC,
        featured_days DESC, created_at DESC
      LIMIT 30`) as BoardPostRow[]
    return NextResponse.json({ ok: true, posts: rows.map(toPublicBoardPost) })
  } catch (error) {
    console.error('[board-posts] failed to load', error)
    return NextResponse.json({ ok: true, posts: [] })
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  const input = cleanBoardPost(body)
  if (input.website) return NextResponse.json({ ok: true })

  const errors = validateBoardPost(input)
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 })

  // Rate limit: at most 5 board posts per IP per hour — the board had no
  // limit at all, so one bot could submit forever (each post = a DB row +
  // a Discord embed). Same pattern the contact form already uses.
  const ip = clientIp(request)
  if (isOverLimit(`board:${ip}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: 'You have posted several times recently. Please wait a little before posting again.' }, { status: 429 })
  }
  recordHit(`board:${ip}`)

  try {
    await ensureSchema()
    const sql = getSql()
    // One post per contact per hour — stops the same org/contact being
    // submitted over and over.
    const recent = await sql`SELECT COUNT(*)::int AS total FROM board_posts
      WHERE contact_value = ${input.contact} AND created_at > NOW() - INTERVAL '1 hour'`
    if (recent[0].total >= 1) {
      return NextResponse.json({ ok: false, error: 'You posted recently. Please wait a little before posting again.' }, { status: 429 })
    }

    const banner = boardBannerFor(`${input.orgName}:${input.title}`)
    const rows = (await sql`INSERT INTO board_posts
      (category, post_type, org_name, title, detail, role_needed, rank, speciality, experience, languages, sells, buy_how, instagram, contact_type, contact_value, logo, banner, featured_days)
      VALUES (${input.category}, ${input.postType}, ${input.orgName}, ${input.title}, ${input.detail}, ${input.roleNeeded}, ${input.rank},
        ${input.speciality}, ${input.experience}, ${input.languages}, ${input.sells}, ${input.buyHow}, ${input.instagram},
        ${input.contactType}, ${input.contact},
        ${input.logo}, ${banner}, ${input.featuredDays})
      RETURNING *`) as BoardPostRow[]

    const saved = rows[0]
    const delivered = await sendBoardPostToDiscord(saved)
    if (delivered) await sql`UPDATE board_posts SET discord_sent = TRUE WHERE id = ${saved.id}`

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[board-posts] failed to save', error)
    return NextResponse.json({ ok: false, error: 'Something went wrong on our side. Please try again in a moment.' }, { status: 500 })
  }
}
