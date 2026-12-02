'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// Scroll reveal: fades/slides its children in the first time they enter
// the viewport. CSS transition only (transform/opacity), no library.
// The hidden state is applied only after mount, so server-rendered content
// is visible without JS; reduced motion shows everything immediately.
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const state = !mounted || visible ? 'reveal is-visible' : 'reveal'
  return (
    <div ref={ref} className={`${state}${className ? ` ${className}` : ''}`}>
      {children}
    </div>
  )
}
