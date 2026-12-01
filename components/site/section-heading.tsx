import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function SectionHeading({
  index,
  eyebrow,
  title,
  children,
  className,
}: {
  index?: string
  eyebrow: string
  title: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex max-w-3xl flex-col gap-5', className)}>
      <p className="flex items-center gap-3 text-[0.65rem] font-bold uppercase tracking-[0.28em] text-ember">
        {index && <span className="border border-ember/35 px-2 py-1 font-mono text-[0.6rem] text-ember-soft">{index}</span>}
        <span className="h-px w-8 bg-ember/70" />
        {eyebrow}
      </p>
      <h2 className="display text-[clamp(2.7rem,7vw,5.8rem)] leading-[0.88] tracking-[-0.02em] text-bone">{title}</h2>
      {children && <p className="max-w-xl border-l border-ember/40 pl-4 text-base leading-relaxed text-mute md:text-lg">{children}</p>}
    </div>
  )
}
