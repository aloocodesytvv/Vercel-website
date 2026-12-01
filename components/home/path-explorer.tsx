'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState, type KeyboardEvent } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { partnerOffers, roles, staffRoles } from '@/lib/site'
import { btn } from '@/lib/ui'
import { cn } from '@/lib/utils'

const paths = [
  { id: 'player', index: '01', label: 'Players', hint: 'Five lanes. Open trials.' },
  { id: 'staff', index: '02', label: 'Staff & Creators', hint: 'Build the brand behind the roster.' },
  { id: 'partner', index: '03', label: 'Partners', hint: 'Scrims, collabs, sponsorship.' },
] as const

type PathId = (typeof paths)[number]['id']

const themes: Record<PathId, { section: string; muted: string; eyebrow: string; tabActive: string; tabIdle: string; rule: string }> = {
  player: {
    section: 'bg-ink text-bone',
    muted: 'text-mute',
    eyebrow: 'text-ember',
    tabActive: 'bg-ember text-ink',
    tabIdle: 'text-bone/60 hover:bg-white/5 hover:text-bone',
    rule: 'border-white/15',
  },
  staff: {
    section: 'bg-bone text-ink',
    muted: 'text-ink/65',
    eyebrow: 'text-ink',
    tabActive: 'bg-ink text-bone',
    tabIdle: 'text-ink/60 hover:bg-ink/5 hover:text-ink',
    rule: 'border-ink/20',
  },
  partner: {
    section: 'bg-[#150b07] text-bone',
    muted: 'text-bone/65',
    eyebrow: 'text-ember-soft',
    tabActive: 'bg-ember text-ink',
    tabIdle: 'text-bone/60 hover:bg-white/5 hover:text-bone',
    rule: 'border-ember/30',
  },
}

function PlayerPanel() {
  const players = roles.filter((role) => role.player)
  const [selected, setSelected] = useState(0)
  const role = players[selected]

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <ul className="flex flex-col border-t border-white/15">
        {players.map((item, index) => (
          <li key={item.id} className="border-b border-white/15">
            <button
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              onMouseEnter={() => setSelected(index)}
              onFocus={() => setSelected(index)}
              className={cn(
                'flex w-full items-center gap-4 py-4 text-left transition-all duration-300 md:py-5',
                index === selected ? 'pl-4 text-ember' : 'text-bone/45 hover:text-bone',
              )}
            >
              <span className="w-6 font-mono text-xs">0{index + 1}</span>
              <span className="display text-[clamp(2.2rem,5.5vw,3.75rem)] leading-none">{item.name}</span>
              <span className="ml-auto hidden text-[0.6rem] font-bold uppercase tracking-[0.22em] text-mute sm:block">{item.tag}</span>
            </button>
          </li>
        ))}
      </ul>

      <div key={role.id} className="clip-cut relative min-h-[28rem] animate-fade-up overflow-hidden bg-panel lg:min-h-[32rem]">
        <Image
          src={role.image}
          alt={`${role.hero} in ${role.skin} splash art from Mobile Legends: Bang Bang`}
          fill
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover object-[50%_18%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 md:p-8">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.28em] text-ember-soft">
            {role.tag} <span className="text-bone/40">/</span> {role.hero}
          </p>
          <p className="max-w-md text-base leading-relaxed text-bone/85">{role.blurb}</p>
          <ul className="flex flex-wrap gap-2">
            {role.traits.map((trait) => (
              <li key={trait} className="border border-white/20 bg-ink/60 px-3 py-1.5 text-[0.7rem] text-bone/80 backdrop-blur-sm">
                {trait}
              </li>
            ))}
          </ul>
          <Link href={`/recruitment?track=player&role=${role.id}`} className={btn.primary}>
            Apply as {role.name}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}

function StaffPanel() {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div className="flex flex-col items-start gap-6 lg:sticky lg:top-28 lg:self-start">
        <p className="font-serif text-[clamp(2rem,4.4vw,3.4rem)] italic leading-[1.08]">
          The brand behind the <span className="text-copper">roster.</span>
        </p>
        <p className="max-w-md text-base leading-relaxed text-ink/70">
          Staff and creators are judged on experience, portfolio and a role-specific trial task, followed by a two-week probation.
        </p>
        <ol className="flex w-full max-w-md flex-col border-y border-ink/20 text-sm">
          {['Send your portfolio or experience', 'Interview with the manager', 'Role-specific trial task', 'Two-week probation'].map((step, index) => (
            <li key={step} className="flex items-center gap-4 border-b border-ink/10 py-3 last:border-0">
              <span className="font-mono text-xs text-ink/50">0{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <Link href="/recruitment?track=staff" className={btn.dark}>
          Apply as staff
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <ol className="border-t border-ink/20">
        {staffRoles.map((role, index) => (
          <li key={role.id} className="border-b border-ink/20">
            <Link
              href={`/recruitment?track=staff&role=${role.id}`}
              className="group grid grid-cols-[2rem_1fr_auto] items-start gap-4 py-5 transition-all duration-300 hover:bg-ink hover:pl-4 hover:pr-4 hover:text-bone md:py-6"
            >
              <span className="pt-2 font-mono text-xs opacity-60">0{index + 1}</span>
              <span className="flex flex-col gap-1">
                <span className="display text-[clamp(1.9rem,4vw,3rem)] leading-none">{role.name}</span>
                <span className="max-w-md text-sm leading-relaxed opacity-65">{role.blurb}</span>
              </span>
              <span className="flex flex-col items-end gap-2 pt-1">
                <span className="hidden text-[0.6rem] font-bold uppercase tracking-[0.2em] opacity-60 sm:block">{role.tag}</span>
                <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

function PartnerPanel() {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <div className="flex flex-col items-start gap-6">
        <h3 className="display text-[clamp(2.8rem,6.5vw,5.5rem)] leading-[0.88]">
          Build with
          <br />
          <span className="text-ember">Ashen Wings.</span>
        </h3>
        <p className="max-w-md text-base leading-relaxed text-bone/70">
          Organisations, creators and brands: we are open to scrims, collaborations and sponsorships. You get a direct line to the manager
          and a team that treats every partnership professionally.
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/contact?topic=partnership" className={btn.primary}>
            Start a partnership
            <ArrowRight className="size-4" />
          </Link>
          <Link href="/partners" className={btn.ghost}>
            See partnerships
          </Link>
        </div>
      </div>

      <ul className="grid gap-px border border-ember/30 bg-ember/30 sm:grid-cols-2">
        {partnerOffers.map((offer, index) => (
          <li key={offer.title} className="group flex flex-col gap-3 bg-[#150b07] p-6 transition-colors duration-300 hover:bg-[#21100a] md:p-7">
            <span className="display text-outline text-6xl text-ember/70 transition-colors duration-300 group-hover:text-ember">0{index + 1}</span>
            <h4 className="text-sm font-bold uppercase tracking-[0.16em]">{offer.title}</h4>
            <p className="text-sm leading-relaxed text-bone/65">{offer.text}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function PathExplorer() {
  const [active, setActive] = useState<PathId>('player')
  const theme = themes[active]

  useEffect(() => {
    const sync = () => {
      const match = window.location.hash.match(/^#path-(player|staff|partner)$/)
      if (match) setActive(match[1] as PathId)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const choose = (id: PathId) => {
    setActive(id)
    window.history.replaceState(null, '', `#path-${id}`)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const current = paths.findIndex((path) => path.id === active)
    const next = (current + (event.key === 'ArrowRight' ? 1 : paths.length - 1)) % paths.length
    choose(paths[next].id)
    document.getElementById(`tab-${paths[next].id}`)?.focus()
  }

  return (
    <section id="paths" className={cn('relative overflow-x-clip transition-colors duration-700', theme.section)}>
      {paths.map((path) => (
        <span key={path.id} id={`path-${path.id}`} aria-hidden="true" className="absolute left-0 top-0 -mt-16 block h-px w-px" />
      ))}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 transition-opacity duration-700',
          active === 'staff' ? 'opacity-0' : 'opacity-100',
          'bg-[radial-gradient(60%_50%_at_85%_0%,rgba(201,123,45,0.16),transparent_70%)]',
        )}
      />

      <div className="relative mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <p className={cn('flex items-center gap-3 text-[0.65rem] font-bold uppercase tracking-[0.28em]', theme.eyebrow)}>
          <span className="border border-current px-2 py-1 font-mono text-[0.6rem]">02</span>
          <span className="h-px w-8 bg-current" />
          Choose your path
        </p>
        <h2 className="display mt-5 text-[clamp(3rem,9vw,8rem)] leading-[0.84] tracking-[-0.03em]">
          One org.
          <br />
          <span className={active === 'staff' ? 'text-copper' : 'text-ember'}>Three ways in.</span>
        </h2>

        <div
          role="tablist"
          aria-label="Choose your path"
          onKeyDown={onKeyDown}
          className={cn('mt-12 grid border md:grid-cols-3', theme.rule)}
        >
          {paths.map((path) => {
            const selected = path.id === active
            return (
              <button
                key={path.id}
                id={`tab-${path.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${path.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(path.id)}
                className={cn(
                  'flex items-center gap-4 border-b px-5 py-4 text-left transition-colors duration-300 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0',
                  theme.rule,
                  selected ? theme.tabActive : theme.tabIdle,
                )}
              >
                <span className="font-mono text-xs opacity-70">{path.index}</span>
                <span className="flex flex-col">
                  <span className="display text-2xl leading-none md:text-3xl">{path.label}</span>
                  <span className="mt-1 text-xs opacity-70">{path.hint}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div key={active} id={`panel-${active}`} role="tabpanel" aria-labelledby={`tab-${active}`} className="mt-12 animate-fade-up">
          {active === 'player' && <PlayerPanel />}
          {active === 'staff' && <StaffPanel />}
          {active === 'partner' && <PartnerPanel />}
        </div>
      </div>
    </section>
  )
}
