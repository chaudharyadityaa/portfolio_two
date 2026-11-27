import { Cloud, Code, Cpu, Database, LayoutDashboard, Server } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import FloatingCard from '../components/FloatingCard.tsx'
import Reveal from '../components/Reveal.tsx'
import SectionHeading from '../components/SectionHeading.tsx'
import SkillPitLoader from '../components/SkillPitLoader.tsx'
import { usePitEligible } from '../hooks/usePitEligible.ts'
import { skillGroups } from '../data/skills.ts'
import type { SkillIcon } from '../data/skills.ts'

const icons: Record<SkillIcon, LucideIcon> = {
  languages: Code,
  backend: Server,
  frontend: LayoutDashboard,
  data: Database,
  architecture: Cpu,
  devops: Cloud,
}

export default function Skills() {
  const showPit = usePitEligible()

  return (
    <section id="skills" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Skills"
            title="The toolkit behind what I ship."
            description="Organized across languages, backend architecture, frontend craft, databases and delivery."
          />
        </Reveal>

        {showPit ? (
          <div className="mt-10">
            <SkillPitLoader />
          </div>
        ) : (
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map((group, index) => {
              const Icon = icons[group.icon]
              return (
                <li key={group.title} className="h-full">
                  <Reveal delay={(index % 3) * 0.08} className="h-full">
                    <FloatingCard padding="p-6 sm:p-7" tiltMax={3} drift="water" className="h-full">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-mono text-[11px] tracking-[0.2em] text-slate-400 uppercase transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-500">
                            0{index + 1}
                          </p>
                          <h3 className="mt-1 font-display text-xl font-extrabold tracking-tight text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-white">
                            {group.title}
                          </h3>
                        </div>
                        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-slate-900/[0.06] text-slate-900 transition-transform duration-500 group-hover/card:scale-110 group-hover/card:-rotate-6 group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-white">
                          <Icon size={19} aria-hidden="true" />
                        </span>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300">
                        {group.subtitle}
                      </p>

                      <ul className="mt-6 flex flex-wrap gap-2">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="rounded-full bg-slate-900/[0.045] px-3 py-1.5 font-mono text-xs text-slate-800 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:text-white group-data-[submerged=true]/card:bg-white/[0.08] group-data-[submerged=true]/card:text-mist-100 group-data-[submerged=true]/card:hover:bg-white group-data-[submerged=true]/card:hover:text-ink-950"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </FloatingCard>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}