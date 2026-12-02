'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

// First-load entrance, exactly as approved in the preview: a black overlay,
// the white phoenix fades/scales in, then the wordmark, then "Rise from the
// ashes." in gold, then the overlay fades out revealing the hero. CSS-only
// motion, ~2.65s total, homepage only. It plays on EVERY full page load
// (first visit and every reload/refresh), but never replays on client-side
// navigation within the same session.
// There is deliberately NO skip control — the user asked for none, the
// animation is short. The overlay can never trap a visitor: its fade-out is
// a CSS animation ending in visibility:hidden (forwards fill), and a timeout
// unmounts it. Reduced motion renders nothing at all.

// In-memory guard: set the first time the intro plays. A full page load
// (or refresh) re-evaluates this module, so the flag resets and the intro
// plays again. Client-side navigations keep the same JS context, so the
// flag persists and the intro is skipped. No storage, no cookies.
let played = false
// Overlay fade starts at 1.95s and takes 0.7s (matches the CSS below).
const DISMISS_MS = 2650
const UNMOUNT_MS = 3400

function markDone() {
  document.documentElement.classList.add('entrance-done')
}

export function Entrance() {
  const pathname = usePathname()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (pathname !== '/') {
      // Not the landing page (or navigated away mid-intro): never show the
      // intro here, and release the hero entrance so it plays normally.
      setShow(false)
      markDone()
      return
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (played || reduced) {
      markDone()
      return
    }
    played = true
    setShow(true)
    const dismiss = setTimeout(markDone, DISMISS_MS)
    const unmount = setTimeout(() => setShow(false), UNMOUNT_MS)
    return () => {
      clearTimeout(dismiss)
      clearTimeout(unmount)
    }
  }, [pathname])

  if (!show) return null

  return (
    <div aria-hidden="true" className="aw-entrance">
      <Image
        src="/ashen-wings-logo.png"
        alt=""
        width={170}
        height={170}
        priority
        className="aw-entrance__logo"
      />
      <Image
        src="/ashen-wings-wordmark.png"
        alt=""
        width={340}
        height={78}
        priority
        className="aw-entrance__word"
      />
      <p className="aw-entrance__tag">Rise from the ashes.</p>
    </div>
  )
}
