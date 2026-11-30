import type { Metadata } from 'next'
import { BoardPage } from '@/components/board/board-page'
import { PageHero } from '@/components/site/page-hero'
import { getApprovedBoardPosts } from '@/lib/db'

export const metadata: Metadata = {
  title: 'Org Board',
  description:
    'The Ashen Wings org board. Organisations, coaches, analysts, casters and stores post their requirements — featured posts sit on top.',
}

// The board list is rendered on the server and cached for 60 seconds, so
// Google sees the posts and every visit does not cost a separate API call.
// Admin board actions revalidate this page on demand, so approvals show
// immediately.
export const revalidate = 60

export default async function BoardPageRoute() {
  const posts = await getApprovedBoardPosts()
  return (
    <>
      <PageHero eyebrow="Org Board" title={<>Find your <span className="text-ember">lineup.</span></>} position="50% 30%">
        One board for the whole MLBB scene. Organisations post what they need, coaches and casters offer their craft, stores list
        what they sell. Featured posts sit on top.
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <BoardPage initialPosts={posts} />
      </section>
    </>
  )
}
