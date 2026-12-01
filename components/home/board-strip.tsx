import { SectionHeading } from '@/components/site/section-heading'
import type { BoardPost } from '@/components/board/board-card'
import { FeaturedSlider } from './featured-slider'
import { Reveal } from './reveal'

export function BoardStrip({ posts }: { posts: BoardPost[] }) {
  return (
    <section id="board" className="border-y border-white/10 bg-panel">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <Reveal>
          <SectionHeading index="03" eyebrow="Community board" title={<>Orgs on the <span className="text-ember">rise.</span></>}>
            Featured organisations, coaches and creators looking for their next move. Post yours and get seen.
          </SectionHeading>
        </Reveal>
        <Reveal delay={100} className="mt-12">
          <FeaturedSlider initialPosts={posts} />
        </Reveal>
      </div>
    </section>
  )
}
