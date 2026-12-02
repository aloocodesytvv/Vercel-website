import Image from 'next/image'
import Link from 'next/link'
import type { PublicTournament } from '@/lib/db'
import { btn } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { DaysLeftChip, SlotsBar } from './tournament-bits'

// The featured tournament: poster on the LEFT, details on the RIGHT —
// a horizontal split, so it reads professional and premium. The poster
// shows whole and uncropped, never squeezed.
export function TournamentFeaturedCard({ tournament }: { tournament: PublicTournament }) {
  return (
    <article className="tourney-featured flex items-stretch overflow-hidden rounded-[18px] bg-[#141318]">
      <div className="relative w-[42%] shrink-0 self-stretch border-r border-tourney-ice/30 bg-black">
        {tournament.poster ? (
          <Image
            src={tournament.poster}
            alt={`${tournament.title} poster`}
            fill
            sizes="(min-width: 1024px) 40vw, 42vw"
            className="object-contain"
          />
        ) : (
          <span className="flex size-full items-center justify-center px-3 text-center text-[0.65rem] font-bold uppercase tracking-[0.2em] text-mute">
            {tournament.title}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-tourney-bright px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-white">
            ★ Featured tournament
          </span>
          <DaysLeftChip tournament={tournament} />
        </div>
        <h3 className="tourney-title text-[clamp(22px,5.4vw,40px)] text-bone">{tournament.title}</h3>
        <p className="text-sm text-mute">
          Hosted by {tournament.hostOrg} · {tournament.datesLabel}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div className="rounded-[10px] border border-tourney-ice/40 bg-tourney-bright/10 p-3">
            <b className="mb-1 block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-tourney-mute">Prize pool</b>
            <span className="tourney-title text-2xl text-tourney-pale">{tournament.prizeLabel}</span>
          </div>
          <div className="rounded-[10px] border border-white/10 p-3">
            <b className="mb-1 block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mute">Format</b>
            <span className="tourney-title text-2xl text-bone">{tournament.format}</span>
          </div>
        </div>
        <SlotsBar tournament={tournament} className="mt-2" />
        <Link href={`/tournaments/${tournament.id}`} className={cn(btn.primary, 'tourney-btn mt-4 self-start')}>
          Register your team →
        </Link>
      </div>
    </article>
  )
}
