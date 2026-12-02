import type { Metadata, Viewport } from 'next'
import { Anton, Barlow_Condensed, Libre_Franklin, Newsreader } from 'next/font/google'
import { Analytics } from '@vercel/analytics/react'
import { siteUrl, site } from '@/lib/site'
import { Entrance } from '@/components/site/entrance'
import './globals.css'

const libre = Libre_Franklin({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-libre' })
const newsreader = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], weight: ['400', '500', '600'], variable: '--font-newsreader' })
const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-barlow',
})
// Anton — the ONE display font for tournament titles (list + detail pages).
const anton = Anton({ subsets: ['latin'], weight: ['400'], variable: '--font-anton' })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${site.name} | MLBB Esports Organisation`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  icons: {
    icon: [{ url: '/favicon.png', type: 'image/png' }],
    apple: [{ url: '/apple-icon.png', type: 'image/png' }],
  },
  openGraph: {
    title: `${site.name} | MLBB Esports Organisation`,
    description: site.description,
    images: [{ url: '/art/hero-pharsa.webp', width: 1920, height: 1080 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#0b0b0e',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${libre.variable} ${newsreader.variable} ${barlow.variable} ${anton.variable}`}>
      <body className="min-h-svh bg-ink text-bone antialiased">
        <Entrance />
        {/* No-JS fallback: without JS the Entrance component never runs, so
            .entrance-done is never added — this restores the hero entrance
            instead of leaving it held invisible by the rule above. */}
        <noscript>
          <style>{`html:not(.entrance-done) #top .animate-hero-art-in { animation: var(--animate-hero-art-in) !important; opacity: 1 !important; } html:not(.entrance-done) #top .animate-fade-up { animation: var(--animate-fade-up) !important; opacity: 1 !important; }`}</style>
        </noscript>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
