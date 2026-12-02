import Link from 'next/link'
import { About } from '@/components/home/about'
import { CtaBand } from '@/components/home/cta-band'
import { FaqList } from '@/components/home/faq-list'
import { Hero } from '@/components/home/hero'
import { News } from '@/components/home/news'
import { Partners } from '@/components/home/partners'
import { Process } from '@/components/home/process'
import { RolesGrid } from '@/components/home/roles-grid'
import { Academy } from '@/components/site/academy'
import { Reveal } from '@/components/site/reveal'
import { SectionDivider } from '@/components/site/section-divider'
import { SectionHeading } from '@/components/site/section-heading'
import { getApprovedBoardPosts } from '@/lib/db'
import { faqs } from '@/lib/site'
import { btn } from '@/lib/ui'

// Cached for 60 seconds — the featured board posts are rendered on the
// server, so Google sees them and the slider needs no client-side fetch.
export const revalidate = 60

export default async function HomePage() {
  const preview = faqs[0].items.slice(0, 4)
  const featured = await getApprovedBoardPosts(true)
  return (
    <>
      <Hero featuredPosts={featured} />
      <SectionDivider />
      <Reveal>
        <About />
      </Reveal>
      <Reveal>
        <RolesGrid />
      </Reveal>
      <Reveal>
        <Process />
      </Reveal>
      <Reveal>
        <News />
      </Reveal>
      <Reveal>
        <Partners />
      </Reveal>
      <SectionDivider />
      <Reveal>
        <div id="academy" className="bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(201,123,45,0.09),transparent_70%)]">
          <Academy showCta />
        </div>
      </Reveal>
      <SectionDivider />
      <Reveal>
        <section id="faq" className="bg-panel">
          <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-[1fr_1.3fr]">
            <div className="flex flex-col gap-6">
              <SectionHeading index="06" eyebrow="Questions" title={<>Quick <span className="text-ember">answers.</span></>}>
                The essentials before you apply.
              </SectionHeading>
              <div>
                <Link href="/faq" className={btn.ghost}>
                  See all questions
                </Link>
              </div>
            </div>
            <FaqList items={preview} />
          </div>
        </section>
      </Reveal>
      <Reveal>
        <CtaBand />
      </Reveal>
    </>
  )
}
