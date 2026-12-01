import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { btn } from '@/lib/ui'
import { Reveal } from './reveal'

const pillars = [
  { title: 'Discipline', text: 'Scheduled practice, honest VOD review and a standard we hold every member to.' },
  { title: 'Community', text: 'A roster that supports each other on and off the Land of Dawn, with a manager who is reachable.' },
  { title: 'Ambition', text: 'We are early, and we say so. Everyone who joins now helps write the first chapter.' },
]

export function About() {
  return (
    <section id="about">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-36">
        <Reveal>
          <p className="flex items-center gap-3 text-[0.65rem] font-bold uppercase tracking-[0.28em] text-ember">
            <span className="border border-ember/40 px-2 py-1 font-mono text-[0.6rem] text-ember-soft">01</span>
            <span className="h-px w-8 bg-ember/70" />
            Who we are
          </p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="display mt-5 text-[clamp(3.2rem,12vw,10.5rem)] leading-[0.82] tracking-[-0.035em] text-bone">
            Built from <span className="text-outline text-ember">zero.</span>
            <br />
            Built to <span className="text-ember">win.</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal delay={150} className="flex flex-col gap-6">
            <p className="text-base leading-relaxed text-mute md:text-lg">
              Ashen Wings is a new Mobile Legends: Bang Bang organisation with big goals and a small, focused team.
            </p>
            <p className="border-l-2 border-ember pl-5 font-serif text-2xl italic leading-snug text-bone md:text-3xl">
              We would rather earn respect with results and professionalism than borrow it with hype.
            </p>
          </Reveal>

          <ul className="flex flex-col border-t border-white/15">
            {pillars.map((pillar, index) => (
              <li key={pillar.title}>
                <Reveal delay={index * 120} className="group grid grid-cols-[3.5rem_1fr] gap-4 border-b border-white/15 py-6 transition-colors hover:bg-white/[0.03] md:grid-cols-[5rem_1fr]">
                  <span className="display text-outline text-5xl text-ember/70 transition-colors group-hover:text-ember md:text-6xl">0{index + 1}</span>
                  <div className="flex flex-col gap-1">
                    <h3 className="display text-3xl text-bone md:text-4xl">{pillar.title}</h3>
                    <p className="max-w-md text-sm leading-relaxed text-mute">{pillar.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative isolate min-h-[28rem] overflow-hidden border-y border-white/10 md:min-h-[36rem]">
        <Image
          src="/art/landing-khufra.webp"
          alt="Khufra in MLBB splash art, wreathed in ember flames"
          fill
          sizes="100vw"
          className="-z-20 object-cover object-[50%_30%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0b0b0e_0%,rgba(11,11,14,.75)_40%,rgba(11,11,14,.1)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/40" />
        <div className="mx-auto flex min-h-[28rem] max-w-7xl flex-col justify-end gap-4 px-5 py-12 md:min-h-[36rem] md:px-8 md:py-16">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.28em] text-ember-soft">Recruitment open</p>
          <h3 className="display text-[clamp(3rem,9vw,7rem)] leading-[0.85] text-bone">
            Trials are <span className="text-gold">open.</span>
          </h3>
          <p className="max-w-sm text-base leading-relaxed text-bone/80">All five lanes + staff. Show us what you can do.</p>
          <div>
            <Link href="/recruitment" className={btn.primary}>
              Apply to join
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
