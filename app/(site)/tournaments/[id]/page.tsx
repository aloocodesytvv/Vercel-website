import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DaysLeftChip, SlotsBar, formatDeadline } from '@/components/tournaments/tournament-bits'
import { TournamentRegistrationForm } from '@/components/tournaments/tournament-registration-form'
import { getPublicTournament } from '@/lib/db'
import { btn } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const tournament = await getPublicTournament(Number(id))
  if (!tournament) return { title: 'Tournament not found' }
  return {
    title: tournament.title,
    description: `${tournament.title} — hosted by ${tournament.hostOrg}. ${tournament.datesLabel}. Prize pool ${tournament.prizeLabel}. Register your team on Ashen Wings.`,
  }
}

export default async function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const tournament = await getPublicTournament(Number(id))
  if (!tournament) notFound()

  const deadline = formatDeadline(tournament.registrationDeadline)
  const closed = tournament.daysLeft !== null && tournament.daysLeft < 0
  const full = tournament.filled >= tournament.slots

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
      <p>
        <Link href="/tournaments" className="text-xs font-bold uppercase tracking-[0.2em] text-tourney-ice hover:text-bone">
          ← All tournaments
        </Link>
      </p>

      {/* The poster, big and whole — never cropped. Its height is capped on
          desktop so the details and the register button stay reachable
          without a full screen of scrolling. */}
      <div className="relative mt-8 h-[62vh] max-h-[620px] min-h-[420px] w-full overflow-hidden rounded-2xl bg-black">
        {tournament.poster ? (
          <Image
            src={tournament.poster}
            alt={`${tournament.title} poster`}
            fill
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="object-contain"
            priority
          />
        ) : (
          <span className="flex size-full items-center justify-center px-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-mute">
            {tournament.title}
          </span>
        )}
      </div>
      <div className="mt-1 h-[3px] bg-gradient-to-r from-[#2b5fc7] via-[#4f8ef7] to-[#8ec2ff] opacity-70" />

      <div className="mt-8 flex flex-col gap-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {tournament.featured && (
              <span className="bg-tourney-bright px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-white">
                ★ Featured tournament
              </span>
            )}
            <DaysLeftChip tournament={tournament} />
          </div>
          <h1 className="tourney-title mt-4 text-4xl text-bone md:text-6xl">{tournament.title}</h1>
          <p className="mt-2 text-sm text-mute">
            Hosted by {tournament.hostOrg} · {tournament.datesLabel}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-tourney-ice/40 bg-tourney-bright/10 p-4">
            <b className="mb-1 block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-tourney-mute">Prize pool</b>
            <span className="tourney-title text-3xl text-tourney-pale">{tournament.prizeLabel}</span>
          </div>
          <div className="rounded-xl border border-white/10 p-4">
            <b className="mb-1 block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mute">Dates</b>
            <span className="text-base font-bold text-bone">{tournament.datesLabel}</span>
          </div>
          <div className="rounded-xl border border-white/10 p-4">
            <b className="mb-1 block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mute">Registration</b>
            <span className="text-base font-bold text-bone">
              {deadline ? `Closes ${deadline}` : 'Open — no deadline set'}
            </span>
          </div>
          <div className="rounded-xl border border-white/10 p-4">
            <b className="mb-1 block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mute">Format &amp; entry</b>
            <span className="text-base font-bold text-bone">{tournament.format}</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <b className="block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mute">Slots</b>
              <SlotsBar tournament={tournament} className="mt-2 min-w-56" />
            </div>
            <div>
              <b className="block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mute">Hosted by</b>
              <p className="mt-2 text-sm font-bold text-bone">{tournament.hostOrg}</p>
              <a
                href={tournament.discordInvite}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold uppercase tracking-[0.15em] text-tourney-ice hover:text-bone"
              >
                Discord server →
              </a>
            </div>
          </div>
        </div>

        {tournament.rules.length > 0 && (
          <div>
            <h2 className="tourney-title text-2xl text-bone md:text-3xl">Rules</h2>
            <ol className="mt-4 flex flex-col gap-3">
              {tournament.rules.map((rule, index) => (
                <li key={index} className="flex gap-3">
                  <span className="tourney-title flex size-8 shrink-0 items-center justify-center rounded-full bg-tourney-bright/15 text-base text-tourney-ice">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-mute">{rule}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="rounded-xl border border-white/10 bg-panel p-5">
          <h2 className="tourney-title text-xl text-bone">How it works</h2>
          <ol className="mt-4 flex flex-col gap-3 md:flex-row md:gap-6">
            {[
              { n: '1', title: 'Register your team', text: 'Fill in the form below.' },
              { n: '2', title: 'Get confirmed', text: 'The organiser confirms your slot on Discord.' },
              { n: '3', title: 'Play & win', text: 'Show up on match day and play.' },
            ].map((step) => (
              <li key={step.n} className="flex flex-1 gap-3">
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

        {tournament.isOpen ? (
          <div>
            <a href="#register" className={cn(btn.primary, 'tourney-btn w-full sm:w-auto')}>
              Register your team →
            </a>
          </div>
        ) : (
          <p className="rounded-xl border border-white/10 bg-panel p-5 text-sm text-mute">
            {closed ? 'Registration for this tournament has closed.' : 'All slots for this tournament are filled.'}
          </p>
        )}
      </div>

      {tournament.isOpen && (
        <div className="mt-10">
          <TournamentRegistrationForm tournament={tournament} />
        </div>
      )}
    </div>
  )
}
