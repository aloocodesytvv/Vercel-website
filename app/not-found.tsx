import Link from 'next/link'
import { LogoMark } from '@/components/site/logo'
import { btn } from '@/lib/ui'

// Branded not-found page: a wrong link, or a page that moved.
// This covers wrong links and app errors only — a full hosting outage
// still shows the host's own page.
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-ink px-5 py-24 text-center text-bone">
      <LogoMark className="size-16" />
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-ember">404 — Page not found</p>
      <h1 className="display max-w-2xl text-[clamp(2.4rem,7vw,4.5rem)]">This page turned to ash.</h1>
      <p className="max-w-md text-base leading-relaxed text-bone/75">
        The page you&apos;re looking for isn&apos;t here — the link may be wrong, or the page may have moved. Head back home, or go
        straight to recruitment.
      </p>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link href="/" className={btn.primary}>
          Back home
        </Link>
        <Link href="/recruitment" className={btn.ghost}>
          Apply to join
        </Link>
      </div>
    </main>
  )
}
