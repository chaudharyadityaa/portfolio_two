import { Award, Briefcase, GraduationCap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import FloatingCard from '../components/FloatingCard.tsx'
import Reveal from '../components/Reveal.tsx'
import SectionHeading from '../components/SectionHeading.tsx'
import { timeline } from '../data/about.ts'
import type { TimelineKind } from '../data/about.ts'

const icons: Record<TimelineKind, LucideIcon> = {
  work: Briefcase,
  education: GraduationCap,
  certification: Award,
}

const kindLabel: Record<TimelineKind, string> = {
  work: 'Experience',
  education: 'Education',
  certification: 'Certification',
}

export default function Experience() {
  const workEntries = timeline.filter((entry) => entry.kind === 'work')
  const academicEntries = timeline.filter((entry) => entry.kind !== 'work')

  return (
    <section id="experience" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow="Experience & Education"
            title="Where I've worked and learned."
            description="Engineering internship experience, computer science degree, and specialized certifications."
          />
        </Reveal>

        <div className="mt-12 space-y-6">
          {/* Primary Work Experience */}
          {workEntries.map((entry) => {
            const Icon = icons[entry.kind]
            return (
              <Reveal key={`${entry.title}-${entry.period}`}>
                <FloatingCard padding="p-7 sm:p-10" tiltMax={2.2}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-2xl bg-slate-900/[0.06] text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-white">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-slate-900/[0.05] px-3.5 py-1 font-mono text-[11px] font-medium tracking-wider text-slate-900 uppercase transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-mist-100">
                        {kindLabel[entry.kind]}
                      </span>
                    </div>
                    <p className="font-mono text-xs font-medium text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300">
                      {entry.period}
                    </p>
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-white sm:text-3xl">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-base font-medium text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300">
                    {entry.organization}
                    {entry.location ? ` · ${entry.location}` : ''}
                  </p>

                  {entry.bullets && (
                    <ul className="mt-6 space-y-3">
                      {entry.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex gap-3 text-sm leading-relaxed text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300 sm:text-base"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 size-1.5 shrink-0 rounded-full bg-slate-900 group-data-[submerged=true]/card:bg-white transition-colors duration-[800ms]"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {entry.tags && (
                    <ul className="mt-7 flex flex-wrap gap-2">
                      {entry.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full bg-slate-900/[0.05] px-3.5 py-1.5 font-mono text-xs text-slate-700 transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/[0.08] group-data-[submerged=true]/card:text-mist-300"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  )}
                </FloatingCard>
              </Reveal>
            )
          })}

          {/* Education & Certifications */}
          <ul className="grid gap-6 md:grid-cols-3">
            {academicEntries.map((entry, index) => {
              const Icon = icons[entry.kind]
              return (
                <li key={`${entry.title}-${entry.period}`} className="h-full">
                  <Reveal delay={index * 0.08} className="h-full">
                    <FloatingCard padding="p-6 sm:p-7" tiltMax={3} className="flex h-full flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <span className="grid size-10 place-items-center rounded-2xl bg-slate-900/[0.06] text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-white">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-slate-900/[0.05] px-3 py-1 font-mono text-[11px] tracking-wider text-slate-600 uppercase transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-mist-300">
                          {kindLabel[entry.kind]}
                        </span>
                      </div>

                      <p className="mt-5 font-mono text-xs text-slate-400 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-500">
                        {entry.period}
                      </p>

                      <h3 className="mt-2 font-display text-xl font-extrabold tracking-tight text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-white">
                        {entry.title}
                      </h3>

                      <p className="mt-1.5 text-sm font-medium text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300">
                        {entry.organization}
                        {entry.location ? ` · ${entry.location}` : ''}
                      </p>

                      {entry.summary && (
                        <p className="mt-3 text-sm leading-relaxed text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300">
                          {entry.summary}
                        </p>
                      )}

                      {entry.tags && (
                        <ul className="mt-5 flex flex-wrap gap-2">
                          {entry.tags.map((tag) => (
                            <li
                              key={tag}
                              className="rounded-full bg-slate-900/[0.05] px-3 py-1 font-mono text-xs text-slate-700 transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/[0.08] group-data-[submerged=true]/card:text-mist-300"
                            >
                              {tag}
                            </li>
                          ))}
                        </ul>
                      )}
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