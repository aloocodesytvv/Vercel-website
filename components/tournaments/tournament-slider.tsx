'use client'

import Image from 'next/image'
import Link from 'next/link'
import { SectionHeading } from '@/components/site/section-heading'
import type { PublicTournament } from '@/lib/db'
import { btn } from '@/lib/ui'
import { DaysLeftChip } from './tournament-bits'

// Homepage tournament slider: an auto-rolling row of poster cards. Tapping
// a poster goes to the tournament list page. CSS animation only — no JS
// timer, no library. With no tournaments yet, the section still renders —
// heading plus an empty state — so the slider is visible before the first
// tournament is ever listed.
export function TournamentSlider({ tournaments }: { tournaments: PublicTournament[] }) {
  if (tournaments.length === 0) {
    return (
      <section id="tournaments" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading index="03" eyebrow="Tournaments" title={<>Play. <span className="text-ember">Win.</span> Rise.</>}>
          Tournaments hosted by the community, listed here.
        </SectionHeading>
        <div className="mt-12 rounded-2xl border border-dashed border-white/15 p-8">
          <p className="text-sm text-mute">No tournaments open right now — check back soon.</p>
          <Link href="/tournaments" className={`${btn.ghost} mt-5`}>
            See all tournaments
          </Link>
        </div>
      </section>
    )
  }
  // The track holds the posters twice and slides by half its width, so the
  // loop is seamless. With very few tournaments, repeat the set so the row
  // is wide enough to fill the screen.
  const loop =
    tournaments.length <= 2 ? [...tournaments, ...tournaments, ...tournaments, ...tournaments] : [...tournaments, ...tournaments]

  return (
    <section id="tournaments" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <SectionHeading index="03" eyebrow="Tournaments" title={<>Play. <span className="text-ember">Win.</span> Rise.</>}>
        Tournaments hosted by the community, listed here. Tap a poster to see them all, then tap one to see its details and
        register your whole team for a slot.
      </SectionHeading>

      <div className="tourney-slider-wrap mt-12">
        <div className="tourney-slider-track">
          {loop.map((tournament, index) => (
            <Link
              key={`${tournament.id}-${index}`}
              href="/tournaments"
              aria-label={`${tournament.title} — see all tournaments`}
              className="flex w-[260px] shrink-0 flex-col gap-2 rounded-2xl border border-tourney-ice/30 bg-[#101014] p-3.5 transition-colors hover:border-tourney-ice/60"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[10px] bg-black">
                {tournament.poster ? (
                  <Image
                    src={tournament.poster}
                    alt={`${tournament.title} poster`}
                    fill
                    sizes="260px"
                    className="object-contain"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center px-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-mute">
                    {tournament.title}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.6rem] font-extrabold uppercase tracking-[0.24em] text-tourney-ice">MLBB Tournament</span>
                <DaysLeftChip tournament={tournament} className="!px-2 !py-0.5 !text-[0.6rem]" />
              </div>
              <h3 className="tourney-title text-2xl text-bone">{tournament.title}</h3>
              <p className="text-[0.8rem] leading-snug text-mute">
                Hosted by {tournament.hostOrg} · {tournament.datesLabel}
              </p>
              <span className="mt-auto pt-1 text-xs font-bold uppercase tracking-[0.15em] text-tourney-ice">
                View tournaments →
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-tourney-ice">
          {tournaments.length} tournament{tournaments.length === 1 ? '' : 's'} open for registration
        </p>
        <Link href="/tournaments" className={btn.ghost}>
          See all tournaments
        </Link>
      </div>
    </section>
  )
}
