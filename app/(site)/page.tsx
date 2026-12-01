import Link from 'next/link'
import { About } from '@/components/home/about'
import { BoardStrip } from '@/components/home/board-strip'
import { CtaBand } from '@/components/home/cta-band'
import { FaqList } from '@/components/home/faq-list'
import { Hero } from '@/components/home/hero'
import { Marquee } from '@/components/home/marquee'
import { News } from '@/components/home/news'
import { PathExplorer } from '@/components/home/path-explorer'
import { Process } from '@/components/home/process'
import { Reveal } from '@/components/home/reveal'
import { SectionHeading } from '@/components/site/section-heading'
import { getApprovedBoardPosts } from '@/lib/db'
import { faqs } from '@/lib/site'

// Cached for 60 seconds — the featured board posts are rendered on the
// server, so Google sees them and the slider needs no client-side fetch.
export const revalidate = 60

export default async function HomePage() {
  const preview = faqs[0].items.slice(0, 4)
  const featured = await getApprovedBoardPosts(true)
  return (
    <>
      <Hero />
      <Marquee />
      <About />
      <PathExplorer />
      <BoardStrip posts={featured} />
      <Process />
      <News />
      <section className="border-t border-white/10 bg-panel">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-[1fr_1.3fr]">
          <Reveal className="flex flex-col gap-6">
            <SectionHeading index="06" eyebrow="Questions" title={<>Quick <span className="text-ember">answers.</span></>}>
              The essentials before you apply.
            </SectionHeading>
            <Link href="/faq" className="text-xs font-bold uppercase tracking-[0.2em] text-ember transition-colors hover:text-bone">
              See all questions
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <FaqList items={preview} />
          </Reveal>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
