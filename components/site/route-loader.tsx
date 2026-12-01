'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

// Light branded veil shown briefly when moving between pages: white
// phoenix + name + tagline + a slim ember progress line. CSS-only motion,
// pointer-events-none so it can never trap a tap, gone in ~500ms, and
// skipped entirely when the user prefers reduced motion.
export function RouteLoader() {
  const pathname = usePathname()
  const first = useRef(true)
  const prev = useRef(pathname)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (first.current) {
      first.current = false
      prev.current = pathname
      return
    }
    if (prev.current === pathname) return
    prev.current = pathname
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setVisible(true)
    setLeaving(false)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setLeaving(true)
      timer.current = setTimeout(() => setVisible(false), 180)
    }, 320)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [pathname])

  if (!visible) return null

  return (
    <div aria-hidden="true" className={`route-loader${leaving ? ' route-loader--leaving' : ''}`}>
      <Image src="/ashen-wings-logo.png" alt="" width={72} height={72} className="size-[72px]" priority={false} />
      <p className="display text-2xl text-bone">Ashen Wings</p>
      <p className="font-serif text-sm italic text-bone/70">Rise from the ashes.</p>
      <span className="route-loader__bar">
        <span />
      </span>
    </div>
  )
}
