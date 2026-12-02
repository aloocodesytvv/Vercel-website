'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { LogoMark } from '@/components/site/logo'
import { btn } from '@/lib/ui'

// App error page for the site section: a page that failed to load.
// Offers a retry, plus a way home. Covers app errors only — a full
// hosting outage still shows the host's own page.
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-[70svh] flex-col items-center justify-center gap-6 px-5 py-24 text-center">
      <LogoMark className="size-16" />
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-ember">Something went wrong</p>
      <h1 className="display max-w-2xl text-[clamp(2.4rem,7vw,4.5rem)]">This page didn&apos;t load.</h1>
      <p className="max-w-md text-base leading-relaxed text-bone/75">
        The page hit a problem while loading. Try again, or head back home — the rest of the site is still standing.
      </p>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <button type="button" onClick={reset} className={btn.primary}>
          Try again
        </button>
        <Link href="/" className={btn.ghost}>
          Back home
        </Link>
      </div>
    </main>
  )
}
