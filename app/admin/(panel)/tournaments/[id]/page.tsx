import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ConfirmButton } from '@/components/admin/confirm-button'
import { fullDate, timeAgo } from '@/components/admin/helpers'
import { TournamentForm } from '@/components/admin/tournament-form'
import { deleteTournamentRegistrationAction, updateTournamentAction } from '@/lib/actions'
import { ensureSchema, getSql, type TournamentPlayer, type TournamentRegistrationRow, type TournamentRow } from '@/lib/db'
import { btn } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Manage tournament' }

export default async function AdminTournamentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ saved?: string; deleted?: string }>
}) {
  const { id } = await params
  const { saved, deleted } = await searchParams
  await ensureSchema()
  const sql = getSql()
  const tournamentId = Number(id)
  if (!Number.isInteger(tournamentId)) notFound()
  const rows = (await sql`SELECT * FROM tournaments WHERE id = ${tournamentId}`) as TournamentRow[]
  const tournament = rows[0]
  if (!tournament) notFound()
  const registrations = (await sql`SELECT * FROM tournament_registrations
    WHERE tournament_id = ${tournamentId} ORDER BY created_at DESC LIMIT 500`) as TournamentRegistrationRow[]

  const initial = {
    id: tournament.id,
    title: tournament.title,
    hostOrg: tournament.host_org,
    poster: tournament.poster,
    datesLabel: tournament.dates_label,
    registrationDeadline: typeof tournament.registration_deadline === 'string' ? tournament.registration_deadline.slice(0, 10) : '',
    prizePool: String(tournament.prize_pool),
    format: tournament.format,
    slots: String(tournament.slots),
    rules: tournament.rules,
    discordWebhook: tournament.discord_webhook,
    discordInvite: tournament.discord_invite,
    featured: tournament.featured,
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-ember">Tournaments · Manage</p>
        <h1 className="display text-5xl text-bone md:text-7xl">{tournament.title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-mute">
          Hosted by {tournament.host_org} · {tournament.dates_label} · {registrations.length} team registration
          {registrations.length === 1 ? '' : 's'}.
        </p>
        <p>
          <Link href="/admin/tournaments" className="text-xs font-bold uppercase tracking-[0.2em] text-ember hover:text-bone">
            ← Back to tournaments
          </Link>
        </p>
      </div>

      {saved && (
        <p role="status" className="border-l-2 border-gold bg-gold/10 p-4 text-sm text-gold">
          Tournament saved — the live pages show the new details now.
        </p>
      )}
      {deleted && (
        <p role="status" className="border-l-2 border-gold bg-gold/10 p-4 text-sm text-gold">
          Registration deleted.
        </p>
      )}

      <TournamentForm initial={initial} submitLabel="Save tournament" adminSubmit={updateTournamentAction} />

      <div className="flex flex-col gap-5">
        <h2 className="display text-3xl text-bone md:text-4xl">
          Registrations <span className="text-ember">({registrations.length})</span>
        </h2>
        {registrations.length === 0 ? (
          <p className="border border-dashed border-white/15 p-8 text-sm text-mute">
            No teams registered yet. When a team registers, it appears here and on the organiser’s Discord.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {registrations.map((registration) => {
              let players: TournamentPlayer[] = []
              try {
                const parsed = JSON.parse(registration.players) as TournamentPlayer[]
                if (Array.isArray(parsed)) players = parsed
              } catch {
                players = []
              }
              return (
                <li key={registration.id} className="flex flex-col gap-4 border border-white/10 bg-panel p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-bold text-bone">
                      {registration.team_name}
                      {registration.team_tag ? <span className="font-normal text-mute"> [{registration.team_tag}]</span> : ''}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-mute">{timeAgo(registration.created_at)}</span>
                      <form action={deleteTournamentRegistrationAction}>
                        <input type="hidden" name="id" value={registration.id} />
                        <input type="hidden" name="tournamentId" value={tournament.id} />
                        <ConfirmButton
                          message="Delete this registration permanently? This cannot be undone."
                          className={cn(btn.ghost, 'px-3 py-2 text-xs text-red-300 hover:text-red-200')}
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <thead>
                        <tr className="text-[0.65rem] uppercase tracking-[0.15em] text-mute">
                          <th className="pb-2 pr-3 font-bold">Player</th>
                          <th className="pb-2 pr-3 font-bold">In-game name</th>
                          <th className="pb-2 pr-3 font-bold">Game ID</th>
                          <th className="pb-2 pr-3 font-bold">Role</th>
                          <th className="pb-2 font-bold">Discord ID</th>
                        </tr>
                      </thead>
                      <tbody>
                        {players.map((player, index) => (
                          <tr key={index} className="border-t border-white/5 text-bone/90">
                            <td className="py-2 pr-3 text-mute">{player.label}</td>
                            <td className="py-2 pr-3 font-bold">{player.ign}</td>
                            <td className="py-2 pr-3 font-mono text-xs">{player.gameId}</td>
                            <td className="py-2 pr-3">{player.role}</td>
                            <td className="py-2 font-mono text-xs">{player.discord}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-mute">
                    Filled by: <span className="text-bone">{registration.filler_discord}</span> · WhatsApp:{' '}
                    <span className="text-bone">{registration.filler_whatsapp}</span>
                    {registration.discord_sent ? ' · In organiser Discord' : ' · Not delivered to organiser Discord'}
                    {' · '}
                    {fullDate(registration.created_at)}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
