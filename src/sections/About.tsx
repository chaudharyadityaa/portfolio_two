import { Database, Rocket, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import FloatingCard from '../components/FloatingCard.tsx'
import Reveal from '../components/Reveal.tsx'
import SectionHeading from '../components/SectionHeading.tsx'
import { aboutParagraphs, highlights } from '../data/about.ts'
import type { HighlightIcon } from '../data/about.ts'

const icons: Record<HighlightIcon, LucideIcon> = {
  tests: ShieldCheck,
  shipped: Rocket,
  data: Database,
}

export default function About() {
  const [lead, ...restParagraphs] = aboutParagraphs

  return (
    <section id="about" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="01"
            eyebrow="About"
            title="Building things that work, then proving it."
          />
        </Reveal>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
          <Reveal>
            <FloatingCard padding="p-7 sm:p-10" tiltMax={2.2}>
              <p
                className={`font-display leading-snug font-bold tracking-tight text-slate-900 transition-colors duration-300 group-data-[submerged=true]/card:text-white ${
                  restParagraphs.length === 0 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                }`}
              >
                {lead}
              </p>

              {restParagraphs.length > 0 && (
                <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300">
                  {restParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              )}
            </FloatingCard>
          </Reveal>

          <ul className="grid gap-4">
            {highlights.map((item, index) => {
              const Icon = icons[item.icon]
              return (
                <li key={item.title}>
                  <Reveal delay={index * 0.09}>
                    <FloatingCard padding="p-6" tiltMax={3}>
                      <div className="flex items-start gap-4">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-slate-900/[0.06] text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-white">
                          <Icon size={20} aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-display text-lg font-bold tracking-tight text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-white">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    </FloatingCard>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}