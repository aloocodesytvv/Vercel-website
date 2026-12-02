import { LogoMark } from '@/components/site/logo'

/**
 * Section divider: a thin gold hairline that fades at the edges, with a
 * small white phoenix mark centred on it. A quiet chapter break between
 * homepage sections. Static, CSS only — no motion, no new assets.
 */
export function SectionDivider() {
  return (
    <div aria-hidden="true" className="relative mx-auto flex max-w-7xl items-center gap-4 px-5 md:px-8">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-ember/50 to-transparent" />
      <LogoMark className="size-6 shrink-0 opacity-90" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-ember/50 to-transparent" />
    </div>
  )
}
