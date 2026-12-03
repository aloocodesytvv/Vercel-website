import { NextResponse } from 'next/server'
import { getPublicTournaments } from '@/lib/db'
import { clientIp, isOverLimit } from '@/lib/rate-limit'

export async function GET(request: Request) {
  // Generous limit — 60 requests per minute per IP. A real visitor never
  // gets near it, but without any limit this route (a function invocation +
  // a DB query on every call) is the cheapest thing to hammer to burn the
  // free monthly allowances.
  const ip = clientIp(request)
  if (isOverLimit(`tournaments-get:${ip}`, 60, 60 * 1000)) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please wait a moment.' }, { status: 429 })
  }
  const tournaments = await getPublicTournaments()
  return NextResponse.json({ ok: true, tournaments })
}
