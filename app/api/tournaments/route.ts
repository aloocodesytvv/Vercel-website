import { NextResponse } from 'next/server'
import { getPublicTournaments } from '@/lib/db'

export async function GET() {
  const tournaments = await getPublicTournaments()
  return NextResponse.json({ ok: true, tournaments })
}
