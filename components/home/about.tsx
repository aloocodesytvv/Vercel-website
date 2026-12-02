import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BoardCard } from '@/components/board/board-card'
import { SectionHeading } from '@/components/site/section-heading'
import { getApprovedBoardPosts } from '@/lib/db'

const pillars = [
  { title: 'Discipline', text: 'Scheduled practice, honest VOD review and a standard we hold every member to.' },
  { title: 'Community', text: 'A roster that supports each other on and off the Land of Dawn, with a manager who is reachable.' },
  { title: 'Ambition', text: 'We are early, and we say so. Everyone who joins now helps write the first chapter.' },
]

export async function About() {
  const featuredPosts = (await getApprovedBoardPosts(true)).slice(0, 3)
  return (
    <section id="about" className="mx-auto grid max-w-7xl gap-14 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-[1.05fr_1fr] lg:items-center">
      <div className="flex flex-col gap-10">
        <SectionHeading index="01" eyebrow="Who we are" title={<>Built from <span className="text-ember">zero.</span> Built to win.</>}>
          Ashen Wings is a new Mobile Legends: Bang Bang organisation with big goals and a small, focused team. We would rather earn
          respect with results and professionalism than borrow it with hype.
        </SectionHeading>

        <ul className="flex flex-col divide-y divide-white/10 border-y border-white/10">
          {pillars.map((pillar, index) => (
            <li key={pillar.title} className="flex gap-5 py-5">
              <span className="display w-10 shrink-0 text-3xl text-ember">0{index + 1}</span>
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-bone">{pillar.title}</h3>
                <p className="text-sm leading-relaxed text-mute">{pillar.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.25em] text-gold">★ Promotion Board</p>
          <Link href="/board" className="text-xs font-bold uppercase tracking-[0.2em] text-ember transition-colors hover:text-bone">
            See the full board →
          </Link>
        </div>
        {featuredPosts.length === 0 ? (
          <div className="flex flex-col items-start gap-4 border border-white/10 bg-panel p-8">
            <h3 className="display text-3xl leading-none text-bone md:text-4xl">
              Your org <span className="text-gold">here.</span>
            </h3>
            <p className="max-w-sm text-sm leading-relaxed text-mute">
              Organisations, coaches, casters and stores post on the board — featured posts sit on top, in gold.
            </p>
            <Link href="/board" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ember hover:text-bone">
              Open the board
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          featuredPosts.map((post) => <BoardCard key={post.id} post={post} />)
        )}
      </div>
    </section>
  )
}
