import Image from 'next/image'
import Link from 'next/link'
import type { PublicTournament } from '@/lib/db'
import { DaysLeftChip, SlotsBar } from './tournament-bits'

// One tournament in the list: the whole poster on top (minimised, nothing
// cropped), details underneath. Cards stack one under another on the list
// page — no slider here — so nothing is hidden when there are many.
export function TournamentCard({ tournament }: { tournament: PublicTournament }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-tourney-ice/30 bg-[#141318] shadow-[0_10px_30px_rgba(15,42,92,0.28)]">
      <Link href={`/tournaments/${tournament.id}`} aria-label={`${tournament.title} — view details`} className="relative block h-[420px] bg-black md:h-[480px]">
        {tournament.poster ? (
          <Image
            src={tournament.poster}
            alt={`${tournament.title} poster`}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-contain"
          />
        ) : (
          <span className="flex size-full items-center justify-center px-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-mute">
            {tournament.title}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-tourney-ice/40 bg-tourney-bright/15 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-tourney-pale">
            {tournament.prizeLabel} prize
          </span>
          <DaysLeftChip tournament={tournament} />
        </div>
        <h3 className="tourney-title mt-1 text-2xl text-bone">{tournament.title}</h3>
        <p className="text-sm text-mute">Hosted by {tournament.hostOrg}</p>
        <p className="text-sm text-mute">
          {tournament.datesLabel} · {tournament.slots} slots
        </p>
        <SlotsBar tournament={tournament} className="mt-2" />
        <Link
          href={`/tournaments/${tournament.id}`}
          className="mt-auto block pt-3 text-[0.8rem] font-extrabold uppercase tracking-[0.08em] text-tourney-ice hover:text-bone"
        >
          View tournament →
        </Link>
      </div>
    </article>
  )
}
