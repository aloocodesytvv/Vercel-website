// Button shapes — one small consistent set, site-wide.
// primary = main CTA: full pill / capsule.
// ghost = secondary: angled parallelogram (clip-slant).
// dark = the rest: soft-rounded corners.
// Press states (active scale/brightness) and hover lift are shared by all.
const base =
  'inline-flex items-center justify-center gap-2.5 px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] transition-all duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.97] active:brightness-90 disabled:pointer-events-none disabled:opacity-50'

export const btn = {
  primary: `${base} rounded-full bg-ember text-ink hover:bg-ember-soft`,
  ghost: `${base} clip-slant bg-white/10 text-bone hover:bg-white/20`,
  dark: `${base} rounded-xl bg-ink text-bone hover:bg-panel-2`,
}

export const eyebrow = 'text-xs font-bold uppercase tracking-[0.3em] text-ember'
