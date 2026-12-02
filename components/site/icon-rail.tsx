'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  MessageCircle,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type RailItem = {
  href?: string
  label: string
  icon?: LucideIcon
  // Extra class for a Lucide icon (e.g. a gold tint).
  iconClassName?: string
  // User-supplied icon image (public/icons/*.png). Renders instead of `icon`.
  img?: string
  disabled?: boolean
  disabledNote?: string
}

const items: RailItem[] = [
  { href: '/', label: 'Home', img: '/icons/icon-home.png' },
  { href: '/board', label: 'Board', img: '/icons/icon-board.png' },
  { href: '/tournaments', label: 'Tournaments', img: '/icons/icon-tournaments.png' },
  { href: '/recruitment', label: 'Recruitment', img: '/icons/icon-recruitment.png' },
  { href: '/partners', label: 'Partners', img: '/icons/icon-partners.png' },
  { href: '/faq', label: 'FAQ', img: '/icons/icon-faq.png' },
  { href: '/contact', label: 'Contact', img: '/icons/icon-contact.png' },
]

const socials: RailItem[] = [
  { href: 'https://instagram.com/ashenwings_esp', label: 'Instagram', icon: Camera },
  { label: 'Discord', icon: MessageCircle, disabled: true, disabledNote: 'Soon' },
]

// Homepage sections, in page order. `rail` is the rail item to highlight
// while that section is in view; `label` is the name the pop-out chip
// shows beside the rail as you scroll.
const HOME_SECTIONS = [
  { id: 'top', rail: '/', label: 'Home' },
  { id: 'about', rail: '/', label: 'About us' },
  { id: 'roles', rail: '/', label: 'Open roles' },
  { id: 'tournaments', rail: '/tournaments', label: 'Tournaments' },
  { id: 'process', rail: '/', label: 'How it works' },
  { id: 'news', rail: '/', label: 'News' },
  { id: 'partners', rail: '/partners', label: 'Partners' },
  { id: 'academy', rail: '/partners', label: 'Academy' },
  { id: 'faq', rail: '/faq', label: 'Quick answers' },
  { id: 'apply', rail: '/recruitment', label: 'Apply now' },
] as const

type Marker = { top: number; height: number; chipLeft: number; chipTop: number }

function RailLink({ item, active, vertical }: { item: RailItem; active: boolean; vertical: boolean }) {
  const key = item.href ?? item.label
  const body = (
    <>
      {item.img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.img} alt="" aria-hidden="true" className="size-5" />
      ) : (
        item.icon && <item.icon className={cn('size-5', item.iconClassName)} />
      )}
      <span className="text-[0.55rem] font-bold uppercase tracking-[0.12em] leading-none">{item.label}</span>
      {item.disabledNote && <span className="text-[0.5rem] font-bold uppercase tracking-widest text-ember">{item.disabledNote}</span>}
      {/* Mobile bottom bar: a small gold underline under the active item. */}
      {!vertical && active && !item.disabled && (
        <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ember" />
      )}
    </>
  )
  const classes = cn(
    'relative flex shrink-0 flex-col items-center justify-center gap-1.5 transition-colors',
    vertical ? 'w-full px-1 py-3' : 'min-w-14 px-3 py-2',
    item.disabled ? 'cursor-not-allowed text-mute/50' : active ? 'text-ember' : 'text-mute hover:text-bone',
  )
  if (item.disabled || !item.href) {
    return (
      <span
        data-rail-key={key}
        className={classes}
        aria-disabled="true"
        title={item.disabled ? `${item.label} — coming soon` : item.label}
      >
        {body}
      </span>
    )
  }
  const external = item.href.startsWith('http')
  if (external) {
    return (
      <a
        data-rail-key={key}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={item.label}
        className={classes}
      >
        {body}
      </a>
    )
  }
  return (
    <Link data-rail-key={key} href={item.href} aria-label={item.label} aria-current={active ? 'page' : undefined} className={classes}>
      {body}
    </Link>
  )
}

export function IconRail() {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const [section, setSection] = useState<{ rail: string; label: string } | null>(null)
  const [marker, setMarker] = useState<Marker | null>(null)

  const isActive = (href?: string) => !!href && !href.startsWith('http') && (href === '/' ? pathname === '/' : pathname.startsWith(href))

  // Active rail item: the homepage section in view wins on '/', otherwise
  // the current route decides.
  const routeActive = items.find((item) => isActive(item.href))?.href
  const activeKey = section?.rail ?? routeActive

  // Scroll-spy on the homepage only: whichever section crosses the middle
  // band of the viewport becomes the active one.
  useEffect(() => {
    if (pathname !== '/') {
      setSection(null)
      return
    }
    const watched = HOME_SECTIONS.map((s) => ({ ...s, el: document.getElementById(s.id) })).filter(
      (s): s is typeof s & { el: HTMLElement } => s.el !== null,
    )
    if (watched.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const hit = watched.find((s) => s.el === entry.target)
            if (hit) setSection({ rail: hit.rail, label: hit.label })
          }
        }
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    watched.forEach((s) => observer.observe(s.el))
    return () => observer.disconnect()
  }, [pathname])

  // Glide the gold marker (and the pop-out chip) to the active rail item.
  // The marker is absolute inside the rail; the chip is fixed so it is
  // never clipped by the rail's own scroll area.
  useEffect(() => {
    const measure = () => {
      const nav = navRef.current
      if (!nav || !activeKey) {
        setMarker(null)
        return
      }
      const el = nav.querySelector<HTMLElement>(`[data-rail-key="${CSS.escape(activeKey)}"]`)
      if (!el) {
        setMarker(null)
        return
      }
      const navRect = nav.getBoundingClientRect()
      const top = el.offsetTop
      setMarker({
        top,
        height: el.offsetHeight,
        chipLeft: navRect.right + 12,
        chipTop: navRect.top + (top - nav.scrollTop) + el.offsetHeight / 2,
      })
    }
    measure()
    window.addEventListener('resize', measure)
    const nav = navRef.current
    nav?.addEventListener('scroll', measure, { passive: true })
    return () => {
      window.removeEventListener('resize', measure)
      nav?.removeEventListener('scroll', measure)
    }
  }, [activeKey])

  return (
    <>
      {/* Desktop: fixed rail on the far left, below the header */}
      <nav
        ref={navRef}
        aria-label="Site sections"
        className="fixed bottom-0 left-0 top-[4.5rem] z-40 hidden w-[4.5rem] flex-col items-center overflow-y-auto border-r border-white/10 bg-ink py-3 md:flex"
      >
        {/* Gliding gold marker on the rail's left edge. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 w-[3px] rounded-full bg-ember transition-all duration-300 ease-out"
          style={{ transform: `translateY(${marker?.top ?? 0}px)`, height: marker?.height ?? 0, opacity: marker ? 1 : 0 }}
        />
        <div className="flex w-full flex-col items-center">
          {items.map((item) => (
            <RailLink key={`${item.label}-${item.href}`} item={item} active={isActive(item.href)} vertical />
          ))}
        </div>
        <div className="mt-auto flex w-full flex-col items-center gap-4 border-t border-white/10 pt-3">
          {/* Partnered with Vantaura Esports — vertical label above the
              socials, so Discord and Instagram sit at the very bottom. */}
          <span className="mt-4 whitespace-nowrap text-[0.625rem] font-bold uppercase tracking-[0.34em] text-gold [writing-mode:vertical-rl] rotate-180">
            Partnered with <span className="text-[#b9b2a4]">Vantaura Esports</span>
          </span>
          {socials.map((item) => (
            <RailLink key={item.label} item={item} active={false} vertical />
          ))}
        </div>
      </nav>

      {/* Pop-out label: names the homepage section in view. Desktop only;
          the mobile bottom bar already shows every label. */}
      {section && marker && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed z-50 hidden whitespace-nowrap rounded-full border border-ember/40 bg-panel px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-bone shadow-lg transition-all duration-300 md:block"
          style={{ left: marker.chipLeft, top: marker.chipTop, transform: 'translateY(-50%)' }}
        >
          {section.label}
        </span>
      )}

      {/* Mobile: bottom bar with horizontal scroll */}
      <nav
        aria-label="Site sections"
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch gap-1 overflow-x-auto border-t border-white/10 bg-ink/95 px-2 py-1.5 backdrop-blur-xl md:hidden"
      >
        {[...items, ...socials].map((item) => (
          <RailLink key={`${item.label}-${item.href}`} item={item} active={isActive(item.href)} vertical={false} />
        ))}
      </nav>
    </>
  )
}
