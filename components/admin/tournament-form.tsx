'use client'

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ImagePlus, LoaderCircle, X } from 'lucide-react'
import { TextAreaField, TextField } from '@/components/forms/controls'
import { btn } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { emptyTournament, validateTournament, type TournamentErrors, type TournamentInput } from '@/lib/validation'

// The admin tournament form: only the user fills this in, from the admin
// panel. There is no organiser-facing form and no approval — what he saves
// here goes live straight away. The poster is shrunk in the browser to at
// most 1080 px wide JPEG before it is sent, so a big poster file can never
// blow up the server-action payload.
const MAX_POSTER_WIDTH = 1080

export function TournamentForm({
  initial,
  submitLabel,
  adminSubmit,
}: {
  initial?: TournamentInput
  submitLabel: string
  adminSubmit: (input: TournamentInput) => Promise<{ ok: boolean; errors?: TournamentErrors }>
}) {
  const [values, setValues] = useState<TournamentInput>(initial ?? emptyTournament)
  const [errors, setErrors] = useState<TournamentErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [posterError, setPosterError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const set = <K extends keyof TournamentInput>(key: K, value: TournamentInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!(key in current)) return current
      const next = { ...current }
      delete next[key as keyof TournamentErrors]
      return next
    })
  }

  const onPosterFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setPosterError('Please choose an image file.')
      return
    }
    setPosterError('')
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, MAX_POSTER_WIDTH / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.width * scale))
      canvas.height = Math.max(1, Math.round(img.height * scale))
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        URL.revokeObjectURL(url)
        setPosterError('Could not read that image.')
        return
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
      if (dataUrl.length > 700_000) {
        setPosterError('That poster is still too big after shrinking. Try a smaller image.')
        return
      }
      set('poster', dataUrl)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      setPosterError('Could not read that image.')
    }
    img.src = url
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validateTournament(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSubmitting(true)
    setServerError('')
    try {
      // The server action redirects to the tournament list on success.
      const result = await adminSubmit(values)
      if (result.errors) {
        setErrors(result.errors)
      } else if (!result.ok) {
        setServerError('Something went wrong. Please try again.')
      }
    } catch {
      setServerError('Network error. Check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8 border border-white/10 bg-panel p-6 md:p-10">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-bone">
          Tournament poster <span className="text-[0.65rem] font-medium normal-case tracking-normal text-mute">Required — the organiser’s own poster, shown whole, never cropped</span>
        </span>
        <div className="flex items-start gap-4">
          {values.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={values.poster} alt="Poster preview" className="w-28 shrink-0 rounded-lg bg-black object-contain ring-1 ring-white/15" />
          ) : (
            <span className="flex h-36 w-28 shrink-0 items-center justify-center rounded-lg bg-panel-2 text-center text-[0.65rem] font-bold uppercase tracking-[0.15em] text-mute ring-1 ring-white/15">
              No poster yet
            </span>
          )}
          <div className="flex flex-col gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPosterFile} />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => fileRef.current?.click()} className={cn(btn.ghost, 'px-4 py-2.5 text-xs')}>
                <ImagePlus className="size-4" />
                {values.poster ? 'Change poster' : 'Upload poster'}
              </button>
              {values.poster && (
                <button type="button" onClick={() => set('poster', '')} className={cn(btn.ghost, 'px-4 py-2.5 text-xs')} aria-label="Remove poster">
                  <X className="size-4" />
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-mute">
              Ask organisers for a 1080×1350 portrait poster. Any portrait poster works — it is shown whole on the site.
              The file is shrunk to at most 1080 px wide before upload.
            </p>
          </div>
        </div>
        {posterError && (
          <p role="alert" className="text-xs font-medium text-red-400">
            {posterError}
          </p>
        )}
        {errors.poster && (
          <p role="alert" className="text-xs font-medium text-red-400">
            {errors.poster}
          </p>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          id="title"
          label="Tournament title"
          placeholder="e.g. PriyanshuZone Gaming Cup — Season 3"
          value={values.title}
          error={errors.title}
          onChange={(event) => set('title', event.target.value)}
        />
        <TextField
          id="hostOrg"
          label="Host organisation"
          placeholder="e.g. Vantaura Esports"
          value={values.hostOrg}
          error={errors.hostOrg}
          onChange={(event) => set('hostOrg', event.target.value)}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          id="datesLabel"
          label="Dates"
          placeholder="e.g. 27–28 Dec 2026"
          hint="Shown exactly as written. Leave the default if dates are not announced yet."
          value={values.datesLabel}
          error={errors.datesLabel}
          onChange={(event) => set('datesLabel', event.target.value)}
        />
        <TextField
          id="registrationDeadline"
          label="Registration deadline"
          type="date"
          hint="The “days left to register” chip counts down to this day. Leave empty for no deadline."
          value={values.registrationDeadline}
          error={errors.registrationDeadline}
          onChange={(event) => set('registrationDeadline', event.target.value)}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <TextField
          id="prizePool"
          label="Prize pool (₹)"
          type="number"
          min={0}
          placeholder="e.g. 5000"
          hint="0 means the prize is TBA."
          value={values.prizePool}
          error={errors.prizePool}
          onChange={(event) => set('prizePool', event.target.value)}
        />
        <TextField
          id="format"
          label="Format"
          placeholder="e.g. 5v5"
          value={values.format}
          error={errors.format}
          onChange={(event) => set('format', event.target.value)}
        />
        <TextField
          id="slots"
          label="Team slots"
          type="number"
          min={2}
          max={512}
          placeholder="e.g. 16"
          value={values.slots}
          error={errors.slots}
          onChange={(event) => set('slots', event.target.value)}
        />
      </div>

      <TextAreaField
        id="rules"
        label="Rules"
        rows={5}
        maxLength={4000}
        placeholder={'One rule per line, e.g.\nAll matches are best of 3.\nTeams must check in 15 minutes early.\nNo emulators — mobile only.'}
        value={values.rules}
        error={errors.rules}
        onChange={(event) => set('rules', event.target.value)}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          id="discordWebhook"
          label="Organiser Discord webhook"
          placeholder="https://discord.com/api/webhooks/…"
          hint="Team registrations are forwarded to this webhook."
          value={values.discordWebhook}
          error={errors.discordWebhook}
          onChange={(event) => set('discordWebhook', event.target.value)}
        />
        <TextField
          id="discordInvite"
          label="Organiser Discord invite"
          placeholder="https://discord.gg/…"
          hint="The “Check on Discord” button after registration points here."
          value={values.discordInvite}
          error={errors.discordInvite}
          onChange={(event) => set('discordInvite', event.target.value)}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 border border-white/10 bg-panel-2 px-4 py-3">
        <input
          type="checkbox"
          checked={values.featured}
          onChange={(event) => set('featured', event.target.checked)}
          className="size-5 accent-[#4f8ef7]"
        />
        <span className="text-sm">
          <strong className="text-bone">Feature this tournament</strong>
          <span className="block text-xs text-mute">
            It becomes the big card on top of the tournament list. Featuring one unfeatures the rest.
          </span>
        </span>
      </label>

      {serverError && (
        <p role="alert" className="border-l-2 border-red-500 bg-red-500/10 p-4 text-sm text-red-300">
          {serverError}
        </p>
      )}

      <div className="flex items-center justify-end border-t border-white/10 pt-6">
        <button type="submit" disabled={submitting} className={btn.primary}>
          {submitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Saving
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  )
}
