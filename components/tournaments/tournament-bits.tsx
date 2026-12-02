import type { PublicTournament } from '@/lib/db'
import { cn } from '@/lib/utils'

export function formatDeadline(deadline: string | null) {
  if (!deadline) return null
  const date = new Date(`${deadline}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// "5 days left to register" / "Registration is live" / "Registration closed".
export function DaysLeftChip({ tournament, className }: { tournament: PublicTournament; className?: string }) {
  const { daysLeft } = tournament
  if (daysLeft !== null && daysLeft < 0) {
    return (
      <span className={cn('inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-mute', className)}>
        Registration closed
      </span>
    )
  }
  if (daysLeft !== null && daysLeft === 0) {
    return (
      <span className={cn('tourney-chip-live rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]', className)}>
        Last day to register
      </span>
    )
  }
  if (daysLeft !== null) {
    return (
      <span className={cn('tourney-chip-live rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]', className)}>
        {daysLeft} day{daysLeft === 1 ? '' : 's'} left to register
      </span>
    )
  }
  return (
    <span className={cn('tourney-chip-live rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]', className)}>
      Registration is live
    </span>
  )
}

export function SlotsBar({ tournament, className }: { tournament: PublicTournament; className?: string }) {
  const percent = tournament.slots > 0 ? Math.round((tournament.filled / tournament.slots) * 100) : 0
  const full = tournament.filled >= tournament.slots
  return (
    <div className={className}>
      <span className="text-xs font-bold text-tourney-ice">
        {tournament.filled} / {tournament.slots} slots filled · {percent}%
      </span>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={cn('h-full rounded-full', full ? 'bg-red-400' : 'bg-gradient-to-r from-[#2b5fc7] to-[#8ec2ff]')}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </div>
    </div>
  )
}
