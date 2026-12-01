import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '@/components/site/section-heading'
import { news } from '@/lib/site'
import { Reveal } from './reveal'

export function News() {
  const [lead, ...rest] = news

  return (
    <section id="news">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <Reveal>
          <SectionHeading index="05" eyebrow="News & updates" title={<>From the <span className="text-ember">org.</span></>}>
            Announcements, standards and open doors from the Ashen Wings team.
          </SectionHeading>
        </Reveal>

        <Reveal delay={100} className="mt-14 grid gap-px border border-white/15 bg-white/15 lg:grid-cols-[1.35fr_1fr]">
          <Link href={lead.href} className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden bg-ink p-6 md:min-h-[34rem] md:p-9">
            <Image
              src={lead.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105"
              style={{ objectPosition: lead.position }}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
            <span className="mb-4 w-fit bg-ember px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ink">{lead.tag}</span>
            <h3 className="display max-w-lg text-[clamp(2.6rem,6vw,4.8rem)] leading-[0.88] text-bone">{lead.title}</h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-bone/75">{lead.excerpt}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ember-soft">
              {lead.cta}
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>

          <div className="grid gap-px">
            {rest.map((item) => (
              <Link key={item.title} href={item.href} className="group grid grid-cols-[7.5rem_1fr] bg-ink transition-colors hover:bg-panel sm:grid-cols-[11rem_1fr]">
                <div className="relative min-h-44 overflow-hidden">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="180px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    style={{ objectPosition: item.position }}
                  />
                </div>
                <div className="flex flex-col gap-2 p-5 md:p-6">
                  <span className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-ember">{item.tag}</span>
                  <h3 className="display text-2xl leading-[0.95] text-bone md:text-3xl">{item.title}</h3>
                  <p className="line-clamp-3 text-sm leading-relaxed text-mute">{item.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-1 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-bone transition-colors group-hover:text-ember">
                    {item.cta}
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
