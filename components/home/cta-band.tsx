import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

// Ember-orange band: hero art faintly visible under a solid ember wash,
// white headline, black primary button + white secondary button — the
// "Your seat on the roster is waiting." band from the upgrade previews.
// Shapes match the site-wide button set in lib/ui.ts: pill for the main
// CTA, soft-rounded for the secondary.
const bandBtn =
  'inline-flex items-center justify-center gap-2.5 px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] transition-all duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.97] active:brightness-95'

export function CtaBand({
  title = 'Your seat on the roster is waiting.',
  text = 'Applications take five minutes. Every one is read by the manager.',
}: {
  title?: string
  text?: string
}) {
  return (
    <section id="apply" className="relative isolate overflow-hidden bg-ember">
      <Image src="/art/recruit-staff.webp" alt="" fill sizes="100vw" className="-z-20 object-cover opacity-20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 py-24 md:px-8 md:py-32">
        <h2 className="display max-w-4xl text-[clamp(2.8rem,8vw,6.5rem)] text-bone">{title}</h2>
        <p className="max-w-lg text-base text-bone/90 md:text-lg">{text}</p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/recruitment" className={`${bandBtn} rounded-full bg-ink text-bone`}>
            Apply now
            <ArrowRight className="size-4" />
          </Link>
          <Link href="/recruitment/status" className={`${bandBtn} rounded-xl bg-bone text-ink`}>
            Check my application
          </Link>
        </div>
      </div>
    </section>
  )
}
