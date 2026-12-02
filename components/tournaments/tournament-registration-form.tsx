'use client'

import { useState, type FormEvent } from 'react'
import { Check, LoaderCircle } from 'lucide-react'
import { DropdownField, TextField } from '@/components/forms/controls'
import type { PublicTournament } from '@/lib/db'
import { btn } from '@/lib/ui'
import { cn } from '@/lib/utils'
import {
  emptyTournamentRegistration,
  tournamentPlayerLabels,
  tournamentRoles,
  validateTournamentRegistration,
  type TournamentRegistrationErrors,
  type TournamentRegistrationInput,
} from '@/lib/validation'

// Team registration form, on the tournament detail page. Whoever fills it
// in — a player or a team manager — puts their OWN Discord ID and WhatsApp
// number; there is no "captain" concept and no rank field anywhere.
export function TournamentRegistrationForm({ tournament }: { tournament: PublicTournament }) {
  const [values, setValues] = useState<TournamentRegistrationInput>(emptyTournamentRegistration)
  const [errors, setErrors] = useState<TournamentRegistrationErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState(false)

  const set = <K extends keyof TournamentRegistrationInput>(key: K, value: TournamentRegistrationInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!(key in current)) return current
      const next = { ...current }
      delete next[key as keyof TournamentRegistrationErrors]
      return next
    })
  }
  const setPlayer = (index: number, key: 'ign' | 'gameId' | 'role' | 'discord', value: string) => {
    setValues((current) => ({
      ...current,
      players: current.players.map((player, i) => (i === index ? { ...player, [key]: value } : player)),
    }))
    setErrors((current) => (current.players ? { ...current, players: undefined, playerErrors: undefined } : current))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validateTournamentRegistration(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSubmitting(true)
    setServerError('')
    try {
      const response = await fetch('/api/tournament-registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tournamentId: tournament.id, ...values }),
      })
      const data = await response.json()
      if (data.ok) {
        setDone(true)
      } else if (data.errors) {
        setErrors(data.errors)
      } else {
        setServerError(data.error ?? 'Something went wrong. Please try again.')
      }
    } catch {
      setServerError('Network error. Check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <form
        id="register"
        onSubmit={submit}
        noValidate
        className="flex scroll-mt-24 flex-col gap-8 border border-tourney-ice/30 bg-[#101623] p-6 md:p-10"
      >
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={(event) => set('website', event.target.value)}
            />
          </label>
        </div>

        <div>
          <h3 id="register-title" className="tourney-title text-3xl text-bone md:text-4xl">
            Register your team
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            Anyone can fill this in — a player or a team manager. Whoever fills it puts their own WhatsApp number. To stop
            spam, the live form allows a maximum of 3 registrations per IP address.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            id="teamName"
            label="Team name"
            placeholder="e.g. Team Apex Gaming"
            value={values.teamName}
            error={errors.teamName}
            onChange={(event) => set('teamName', event.target.value)}
          />
          <TextField
            id="teamTag"
            label="Team tag"
            optional
            placeholder="e.g. TAG"
            value={values.teamTag}
            error={errors.teamTag}
            onChange={(event) => set('teamTag', event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-6">
          {values.players.map((player, index) => {
            const per = errors.playerErrors?.[index] ?? {}
            return (
              <fieldset key={player.label} className="flex flex-col gap-4 border border-white/10 bg-panel p-5">
                <legend className="px-2 text-xs font-bold uppercase tracking-[0.18em] text-tourney-ice">{player.label}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    id={`ign-${index}`}
                    label="In-game name (IGN)"
                    placeholder="e.g. Apex.Kai"
                    value={player.ign}
                    error={per.ign}
                    onChange={(event) => setPlayer(index, 'ign', event.target.value)}
                  />
                  <TextField
                    id={`gameId-${index}`}
                    label="In-game ID"
                    placeholder="Numbers only"
                    inputMode="numeric"
                    value={player.gameId}
                    error={per.gameId}
                    onChange={(event) => setPlayer(index, 'gameId', event.target.value)}
                  />
                  <DropdownField
                    id={`role-${index}`}
                    label="Role"
                    placeholder="Choose role"
                    options={tournamentRoles}
                    value={player.role}
                    error={per.role}
                    onValueChange={(value) => setPlayer(index, 'role', value)}
                  />
                  <TextField
                    id={`discord-${index}`}
                    label="Discord ID"
                    placeholder="e.g. kai_07"
                    value={player.discord}
                    error={per.discord}
                    onChange={(event) => setPlayer(index, 'discord', event.target.value)}
                  />
                </div>
              </fieldset>
            )
          })}
        </div>

        <fieldset className="flex flex-col gap-4 border border-tourney-ice/30 bg-panel p-5">
          <legend className="px-2 text-xs font-bold uppercase tracking-[0.18em] text-tourney-ice">
            Your details — person filling this form
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="fillerDiscord"
              label="Your Discord ID"
              placeholder="e.g. kai_07"
              value={values.fillerDiscord}
              error={errors.fillerDiscord}
              onChange={(event) => set('fillerDiscord', event.target.value)}
            />
            <TextField
              id="fillerWhatsapp"
              label="Your WhatsApp number"
              placeholder="e.g. +91 98765 43210"
              inputMode="tel"
              value={values.fillerWhatsapp}
              error={errors.fillerWhatsapp}
              onChange={(event) => set('fillerWhatsapp', event.target.value)}
            />
          </div>
          <p className="text-xs leading-relaxed text-mute">
            Whoever fills this form puts their own WhatsApp number — player or manager, it doesn’t matter.
          </p>
        </fieldset>

        {errors.players && (
          <p role="alert" className="text-xs font-medium text-red-400">
            {errors.players}
          </p>
        )}
        {serverError && (
          <p role="alert" className="border-l-2 border-red-500 bg-red-500/10 p-4 text-sm text-red-300">
            {serverError}
          </p>
        )}

        <div className="flex items-center justify-end border-t border-white/10 pt-6">
          <button type="submit" disabled={submitting} className={cn(btn.primary, 'tourney-btn')}>
            {submitting ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Sending
              </>
            ) : (
              'Submit registration'
            )}
          </button>
        </div>
      </form>

      {done && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-5" role="dialog" aria-modal="true" aria-label="Registration completed">
          <div className="w-full max-w-sm rounded-2xl border border-tourney-ice/50 bg-ink p-6 text-center shadow-2xl shadow-black/60">
            <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-tourney-bright text-white">
              <Check className="size-6" />
            </span>
            <h3 className="tourney-title text-2xl text-bone">Registration completed</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">
              You can check your registration on <strong className="text-bone">{tournament.hostOrg}’s Discord server</strong>.
            </p>
            <a href={tournament.discordInvite} target="_blank" rel="noopener noreferrer" className={cn(btn.primary, 'tourney-btn mt-5 w-full')}>
              Check on Discord →
            </a>
            <button
              type="button"
              onClick={() => setDone(false)}
              className="mt-3 w-full rounded-full border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] text-bone transition-colors hover:bg-white/5"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  )
}
