import type { Metadata } from 'next'
import Link from 'next/link'
import { TournamentCard } from '@/components/tournaments/tournament-card'
import { TournamentFeaturedCard } from '@/components/tournaments/tournament-featured-card'
import { formatPrize, getPublicTournaments } from '@/lib/db'

export const metadata: Metadata = {
  title: 'Tournaments',
  description:
    'MLBB tournaments listed by Ashen Wings. Tap one to see its details and register your whole team for a slot.',
}

// The tournament list is rendered on the server and cached for 60 seconds,
// like the board page. Admin tournament actions revalidate this page on
// demand, so new tournaments show immediately.
export const revalidate = 60

export default async function TournamentsPage() {
  const tournaments = await getPublicTournaments()
  const featured = tournaments.find((tournament) => tournament.featured) ?? null
  const rest = featured ? tournaments.filter((tournament) => tournament.id !== featured.id) : tournaments
  const open = tournaments.filter((tournament) => tournament.isOpen).length
  const totalPrize = tournaments.reduce((sum, tournament) => sum + tournament.prizePool, 0)
  const totalSlots = tournaments.reduce((sum, tournament) => sum + tournament.slots, 0)

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
      <p>
        <Link href="/" className="text-xs font-bold uppercase tracking-[0.2em] text-tourney-ice hover:text-bone">
          ← Back to homepage
        </Link>
      </p>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.3em] text-tourney-ice">Tournaments</p>
      <h1 className="tourney-title mt-2 text-5xl text-bone md:text-7xl">
        All <span className="text-tourney-ice">tournaments.</span>
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        Tap one to see its details and register your team.
      </p>

      {tournaments.length > 0 && (
        <div className="mt-6 grid grid-cols-3 gap-2.5 md:gap-4">
          <div className="rounded-2xl border border-tourney-ice/30 bg-tourney-panel px-3 py-4 text-center md:px-4 md:py-5">
            <b className="tourney-title block text-[clamp(21px,6vw,32px)] text-tourney-pale">{open}</b>
            <span className="mt-1 block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-tourney-mute md:text-[0.65rem]">
              Tournaments open
            </span>
          </div>
          <div className="rounded-2xl border border-tourney-ice/30 bg-tourney-panel px-3 py-4 text-center md:px-4 md:py-5">
            <b className="tourney-title block text-[clamp(21px,6vw,32px)] text-tourney-pale">{formatPrize(totalPrize)}</b>
            <span className="mt-1 block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-tourney-mute md:text-[0.65rem]">
              Total prize pool
            </span>
          </div>
          <div className="rounded-2xl border border-tourney-ice/30 bg-tourney-panel px-3 py-4 text-center md:px-4 md:py-5">
            <b className="tourney-title block text-[clamp(21px,6vw,32px)] text-tourney-pale">{totalSlots}</b>
            <span className="mt-1 block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-tourney-mute md:text-[0.65rem]">
              Team slots
            </span>
          </div>
        </div>
      )}

      {tournaments.length === 0 ? (
        <p className="mt-10 border border-dashed border-white/15 p-8 text-sm text-mute">
          No tournaments listed yet. When Ashen Wings lists one, it appears here — check back soon.
        </p>
      ) : (
        <>
          {featured && (
            <div className="mt-8">
              <TournamentFeaturedCard tournament={featured} />
            </div>
          )}
          {rest.length > 0 && (
            <div className="mt-6 flex flex-col gap-5">
              {rest.map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          )}

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-panel p-6">
              <h3 className="tourney-title text-2xl text-bone">How it works</h3>
              <ol className="mt-4 flex flex-col gap-3">
                {[
                  { n: '1', title: 'Pick a tournament', text: 'Tap it to see the full details.' },
                  { n: '2', title: 'Register your whole team', text: 'Fill in the form at the bottom of the page.' },
                  { n: '3', title: 'The organiser confirms your slot', text: 'On their Discord server.' },
                ].map((step) => (
                  <li key={step.n} className="flex gap-3">
                    <span className="tourney-title flex size-8 shrink-0 items-center justify-center rounded-full bg-tourney-bright/15 text-base text-tourney-ice">
                      {step.n}
                    </span>
                    <p className="text-sm leading-relaxed text-mute">
                      <strong className="text-bone">{step.title}</strong> — {step.text}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-2xl border border-white/10 bg-panel p-6">
              <h3 className="tourney-title text-2xl text-bone">List your tournament</h3>
              <p className="mt-3 text-sm leading-relaxed text-mute">
                Run a tournament and want it listed here? Contact Ashen Wings on Instagram or Discord with your poster, dates,
                slots and prize details. Ashen Wings adds it to the site themselves through the admin panel — there is no
                organiser form.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-mute">
                Can’t find your tournament? Ask us to list it — message Ashen Wings on Instagram or Discord with your poster,
                dates, slots and prize.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
