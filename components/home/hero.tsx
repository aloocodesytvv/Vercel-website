import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { site } from '@/lib/site'
import { btn } from '@/lib/ui'
import { AshenDrift } from './ashen-drift'
import { Parallax } from './parallax'

const doors = [
  { href: '#path-player', index: '01', title: 'I play', text: 'Five lanes. Open trials.' },
  { href: '#path-staff', index: '02', title: 'I create', text: 'Coaches, editors, mods.' },
  { href: '#path-partner', index: '03', title: 'I partner', text: 'Scrims, collabs, sponsors.' },
]

export function Hero() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <Parallax className="absolute inset-x-0 -top-[15%] -z-30 h-[118%]">
        <Image
          src="/art/hero-pharsa.webp"
          alt="Pharsa in Empress Phoenix splash art from Mobile Legends: Bang Bang"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[68%_25%]"
        />
      </Parallax>
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,#0b0b0e_0%,rgba(11,11,14,.9)_30%,rgba(11,11,14,.35)_62%,rgba(11,11,14,.1)_100%)]" />
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(0deg,#0b0b0e_0%,rgba(11,11,14,.2)_38%,rgba(11,11,14,.55)_100%)]" />
      <AshenDrift className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />

      <p
        aria-hidden="true"
        className="absolute bottom-48 right-6 hidden text-[0.6rem] font-bold uppercase tracking-[0.45em] text-bone/45 [writing-mode:vertical-rl] lg:block"
      >
        {site.game} / Esports organisation
      </p>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-10 pt-32 md:px-8 md:pt-36">
        <p
          className="inline-flex w-fit animate-fade-up items-center gap-3 border border-ember/50 bg-ink/70 px-4 py-2 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-ember-soft backdrop-blur-md"
          style={{ animationDelay: '60ms' }}
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-ember" />
          </span>
          Recruitment is open
        </p>

        <h1 className="display mt-6 text-[clamp(4.6rem,28vw,9rem)] leading-[0.76] tracking-[-0.04em] md:text-[clamp(7rem,18.5vw,14.5rem)]">
          <span className="block animate-fade-up text-bone" style={{ animationDelay: '160ms' }}>
            Ashen
          </span>
          <span className="block animate-fade-up pl-[0.35em] text-ember" style={{ animationDelay: '280ms' }}>
            Wings
          </span>
        </h1>

        <div className="mt-8 flex animate-fade-up flex-col gap-6 md:flex-row md:items-end md:justify-between" style={{ animationDelay: '420ms' }}>
          <div className="flex max-w-xl flex-col gap-4">
            <p className="font-serif text-3xl italic text-gold md:text-4xl">{site.tagline}</p>
            <p className="text-base leading-relaxed text-bone/75 md:text-lg">
              A young {site.game} organisation built on discipline, community and ambition. Join the founding roster, or partner with a team
              that is only getting started.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/recruitment" className={`${btn.primary} whitespace-nowrap`}>
              Apply now
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/board" className={`${btn.ghost} whitespace-nowrap`}>
              Community board
            </Link>
          </div>
        </div>
      </div>

      <nav aria-label="Choose your path" className="relative mx-auto w-full max-w-7xl px-5 pb-6 md:px-8 md:pb-8">
        <ul className="grid gap-px border border-white/15 bg-white/15 md:grid-cols-3">
          {doors.map((door) => (
            <li key={door.href} className="bg-ink/75 backdrop-blur-md">
              <a
                href={door.href}
                className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-300 hover:bg-ember hover:text-ink md:py-5"
              >
                <span className="flex items-center gap-5">
                  <span className="font-mono text-xs text-ember transition-colors group-hover:text-ink">{door.index}</span>
                  <span className="flex flex-col">
                    <span className="display text-3xl leading-none">{door.title}</span>
                    <span className="mt-1 text-xs text-mute transition-colors group-hover:text-ink/75">{door.text}</span>
                  </span>
                </span>
                <ArrowDown className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-y-1" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
