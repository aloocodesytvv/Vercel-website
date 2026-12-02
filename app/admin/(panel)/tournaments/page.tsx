import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ConfirmButton } from '@/components/admin/confirm-button'
import { fullDate, timeAgo } from '@/components/admin/helpers'
import { deleteTournamentAction, setTournamentFeaturedAction } from '@/lib/actions'
import { ensureSchema, getSql, tournamentDaysLeft, type TournamentRow } from '@/lib/db'
import { btn } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Tournaments' }

export default async function AdminTournamentsPage({ searchParams }: { searchParams: Promise<{ added?: string }> }) {
  const { added } = await searchParams
  await ensureSchema()
  const sql = getSql()
  const rows = (await sql`SELECT t.*, COALESCE(COUNT(r.id), 0)::int AS registrations
    FROM tournaments t
    LEFT JOIN tournament_registrations r ON r.tournament_id = t.id
    GROUP BY t.id
    ORDER BY t.featured DESC, t.created_at DESC`) as (TournamentRow & { registrations: number })[]
  const totalRegistrations = rows.reduce((sum, row) => sum + row.registrations, 0)

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-ember">
            {rows.length} tournament{rows.length === 1 ? '' : 's'} · {totalRegistrations} team registration{totalRegistrations === 1 ? '' : 's'}
          </p>
          <h1 className="display text-5xl text-bone md:text-7xl">Tournaments</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-mute">
            Only you add tournaments here — you talk to organisers personally, then put the whole tournament on the site
            yourself. It goes live straight away, with no approval queue. Team registrations land here and on the organiser’s
            Discord.
          </p>
        </div>
        <Link href="/admin/tournaments/new" className={btn.primary}>
          + Add tournament
        </Link>
      </div>

      {added && (
        <p role="status" className="border-l-2 border-gold bg-gold/10 p-4 text-sm text-gold">
          Tournament added — it is live on the homepage slider and the tournament list now.
        </p>
      )}

      {rows.length === 0 ? (
        <p className="border border-dashed border-white/15 p-8 text-sm text-mute">
          No tournaments yet. Add one with the organiser’s poster, dates, slots, prize and Discord details.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((tournament) => {
            const daysLeft = tournamentDaysLeft(tournament.registration_deadline)
            return (
              <li key={tournament.id} className="flex flex-col gap-4 border border-white/10 bg-panel p-5 md:flex-row md:gap-6">
                <div className="relative aspect-[3/4] w-28 shrink-0 overflow-hidden bg-black ring-1 ring-white/10">
                  {tournament.poster ? (
                    <Image src={tournament.poster} alt="" fill sizes="7rem" className="object-contain" />
                  ) : (
                    <span className="flex size-full items-center justify-center px-2 text-center text-[0.6rem] font-bold uppercase tracking-widest text-mute">
                      No poster
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {tournament.featured && (
                      <span className="bg-tourney-bright px-2 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-white">
                        ★ Featured
                      </span>
                    )}
                    <span className="bg-white/5 px-2 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-bone/80">
                      {tournament.registrations} registration{tournament.registrations === 1 ? '' : 's'}
                    </span>
                    <span className="text-xs text-mute">{timeAgo(tournament.created_at)}</span>
                  </div>
                  <div>
                    <p className="font-bold text-bone">
                      {tournament.title} <span className="font-normal text-mute">— {tournament.host_org}</span>
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-mute">
                      {tournament.dates_label} · {tournament.format} · ₹{tournament.prize_pool.toLocaleString('en-IN')} prize ·{' '}
                      {tournament.slots} slots
                      {daysLeft !== null ? (daysLeft >= 0 ? ` · ${daysLeft} day${daysLeft === 1 ? '' : 's'} left to register` : ' · Registration closed') : ' · No deadline'}
                    </p>
                  </div>
                  <p className="text-xs text-mute">
                    Webhook: {tournament.discord_webhook ? 'set' : 'missing'} · Invite: {tournament.discord_invite ? 'set' : 'missing'}
                    {tournament.registration_deadline ? ` · Deadline ${fullDate(tournament.registration_deadline)}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 flex-row flex-wrap gap-2 md:flex-col">
                  <Link href={`/admin/tournaments/${tournament.id}`} className={cn(btn.primary, 'px-4 py-2.5 text-xs')}>
                    Manage
                  </Link>
                  {!tournament.featured && (
                    <form action={setTournamentFeaturedAction}>
                      <input type="hidden" name="id" value={tournament.id} />
                      <button type="submit" className={cn(btn.ghost, 'px-4 py-2.5 text-xs')}>
                        Feature
                      </button>
                    </form>
                  )}
                  <form action={deleteTournamentAction}>
                    <input type="hidden" name="id" value={tournament.id} />
                    <ConfirmButton
                      message="Delete this tournament permanently? Its registrations go with it. This cannot be undone."
                      className={cn(btn.ghost, 'px-4 py-2.5 text-xs text-red-300 hover:text-red-200')}
                    >
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
