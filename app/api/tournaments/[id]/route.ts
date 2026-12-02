import { NextResponse } from 'next/server'
import { getPublicTournament } from '@/lib/db'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const tournament = await getPublicTournament(Number(id))
  if (!tournament) return NextResponse.json({ ok: false, error: 'Tournament not found.' }, { status: 404 })
  return NextResponse.json({ ok: true, tournament })
}
