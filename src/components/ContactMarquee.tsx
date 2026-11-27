const phrases = [
  "Let's talk",
  'Open to work',
  'Java Full-Stack',
  'Spring Boot',
  'Software developer',
  'Say hello',
]

interface RowProps {
  reverse?: boolean
  outline?: boolean
}

function Row({ reverse = false, outline = false }: RowProps) {
  const half = (
    <div className="flex shrink-0 items-center">
      {phrases.map((phrase) => (
        <span key={phrase} className="flex items-center pr-10">
          <span
            className="font-display text-5xl font-extrabold tracking-tight uppercase sm:text-7xl"
            style={
              outline
                ? { color: 'transparent', WebkitTextStroke: '1.25px rgba(255, 255, 255, 0.25)' }
                : { color: 'rgba(255, 255, 255, 0.92)' }
            }
          >
            {phrase}
          </span>
          <span className="pl-10 text-xl text-white/35">●</span>
        </span>
      ))}
    </div>
  )

  return (
    <div className="marquee overflow-hidden">
      <div className={`marquee-track ${reverse ? 'marquee-rev' : ''}`}>
        {half}
        {half}
      </div>
    </div>
  )
}

export default function ContactMarquee() {
  return (
    <div aria-hidden="true" className="space-y-3 overflow-hidden py-10">
      <Row />
      <Row reverse outline />
    </div>
  )
}
