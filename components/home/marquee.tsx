const items = ['Recruitment open', 'Five lanes', 'Staff & creators', 'Scrims welcome', 'Partners welcome', 'Founding roster']

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden}>
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="display px-8 py-4 text-2xl text-bone/90 md:text-3xl">{item}</span>
          <span aria-hidden="true" className="size-2 rotate-45 bg-ember" />
        </li>
      ))}
    </ul>
  )
}

export function Marquee() {
  return (
    <div className="marquee overflow-hidden border-y border-white/10 bg-panel" role="presentation">
      <div className="marquee-track flex w-max">
        <Row />
        <Row hidden />
      </div>
    </div>
  )
}
