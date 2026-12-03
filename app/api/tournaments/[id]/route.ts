import { NextResponse } from 'next/server'
import { getPublicTournament } from '@/lib/db'
import { clientIp, isOverLimit } from '@/lib/rate-limit'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // Generous limit — 60 requests per minute per IP (see /api/tournaments).
  const ip = clientIp(request)
  if (isOverLimit(`tournament-get:${ip}`, 60, 60 * 1000)) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please wait a moment.' }, { status: 429 })
  }
  const { id } = await params
  const tournament = await getPublicTournament(Number(id))
  if (!tournament) return NextResponse.json({ ok: false, error: 'Tournament not found.' }, { status: 404 })
  return NextResponse.json({ ok: true, tournament })
}
