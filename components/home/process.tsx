import { SectionHeading } from '@/components/site/section-heading'
import { Reveal } from './reveal'

const steps = [
  { title: 'Apply', text: 'Fill in the form. It takes about five minutes and you get a tracking code instantly.' },
  { title: 'Review', text: 'The manager reads every application personally, usually within 7 to 14 days.' },
  { title: 'Trial', text: 'Players are invited to trial scrims on any day; staff and creators get an interview and a role-specific trial task.' },
  { title: 'Join the roster', text: 'Accepted members get onboarding, a role and a seat on the founding roster.' },
]

export function Process() {
  return (
    <section id="process" className="border-y border-white/10 bg-panel">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <Reveal>
          <SectionHeading index="04" eyebrow="How it works" title={<>From form to <span className="text-ember">roster.</span></>}>
            A clear path with no ghosting. You can follow your application any time with your tracking code.
          </SectionHeading>
        </Reveal>

        <ol className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
          <span aria-hidden="true" className="absolute bottom-2 left-[0.4rem] top-2 w-px bg-white/15 md:hidden" />
          <span aria-hidden="true" className="absolute left-0 right-0 top-[0.4rem] hidden h-px bg-white/15 md:block" />
          {steps.map((step, index) => (
            <li key={step.title} className="relative pl-9 md:pl-0 md:pt-10">
              <span aria-hidden="true" className="absolute left-0 top-1 size-3 rounded-full bg-ember ring-4 ring-ember/20 md:top-0" />
              <Reveal delay={index * 140} className="flex flex-col gap-3">
                <span className="display text-outline text-7xl text-ember/60 md:text-8xl">0{index + 1}</span>
                <h3 className="display text-3xl text-bone md:text-4xl">{step.title}</h3>
                <p className="text-sm leading-relaxed text-mute">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
