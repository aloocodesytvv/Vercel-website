import type { Metadata } from 'next'
import Link from 'next/link'
import { TournamentForm } from '@/components/admin/tournament-form'
import { addTournamentAction } from '@/lib/actions'

export const metadata: Metadata = { title: 'Add tournament' }

export default function AdminTournamentNewPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-ember">Tournaments · Add it yourself</p>
        <h1 className="display text-5xl text-bone md:text-7xl">Add a tournament</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-mute">
          Put the whole tournament on the site yourself — poster, dates, slots, prize, rules and the organiser’s Discord
          details. It goes live on the homepage slider and the tournament list straight away. No organiser form, no approval.
        </p>
        <p>
          <Link href="/admin/tournaments" className="text-xs font-bold uppercase tracking-[0.2em] text-ember hover:text-bone">
            ← Back to tournaments
          </Link>
        </p>
      </div>
      <TournamentForm submitLabel="Add tournament" adminSubmit={addTournamentAction} />
    </div>
  )
}
