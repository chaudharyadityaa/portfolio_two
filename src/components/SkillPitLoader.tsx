import { Component, lazy, Suspense, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useElementSubmerged } from '../hooks/usePaintSubmerged.ts'
import { skillGroups } from '../data/skills.ts'

const SkillPit = lazy(() => import('./SkillPit.tsx'))

/** The most important skills, shown first. All of them also appear in the category tabs. */
const HIGHLIGHTS = [
  'Java 21',
  'Spring Boot',
  'Spring Security',
  'Hibernate',
  'REST API Design',
  'JWT Authentication',
  'Microservices',
  'Apache Kafka',
  'Redis',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'SQL',
  'React',
  'TypeScript',
  'JavaScript (ES6+)',
  'Vite',
  'Tailwind CSS',
  'GSAP',
  'Three.js',
  'HTML5',
  'CSS3',
  'Node.js',
  'Docker',
  'AWS',
  'GitHub Actions',
  'JUnit 5',
  'Mockito',
  'Git',
  'Maven',
  'Flyway Migrations',
  'Agile / Scrum',
]

interface Tab {
  id: string
  title: string
  subtitle: string
  labels: string[]
}

const TABS: Tab[] = [
  {
    id: 'highlights',
    title: 'Highlights',
    subtitle: 'The tools I reach for most. Pick a category above to see everything in it.',
    labels: HIGHLIGHTS,
  },
  ...skillGroups.map((group) => ({
    id: group.icon,
    title: group.title,
    subtitle: group.subtitle,
    labels: group.items,
  })),
]

class PitBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function SkillPitLoader() {
  const [activeId, setActiveId] = useState(TABS[0].id)
  const tabsRef = useRef<HTMLDivElement>(null)
  const dark = useElementSubmerged(tabsRef)
  const active = TABS.find((tab) => tab.id === activeId) ?? TABS[0]

  return (
    <div>
      <div
        ref={tabsRef}
        role="tablist"
        aria-label="Skill categories"
        className="flex flex-wrap gap-2.5"
      >
        {TABS.map((tab) => {
          const selected = tab.id === activeId
          const tone = selected
            ? dark
              ? 'bg-white text-ink-950'
              : 'bg-slate-900 text-white'
            : dark
              ? 'bg-white/10 text-mist-100 hover:bg-white/20'
              : 'bg-slate-900/[0.06] text-slate-800 hover:bg-slate-900/10'
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(tab.id)}
              className={`rounded-full px-4 py-2 font-display text-sm font-bold tracking-tight transition-colors duration-500 ${tone}`}
            >
              {tab.title}
            </button>
          )
        })}
      </div>

      <p
        className={`mt-4 max-w-2xl text-sm leading-relaxed transition-colors duration-500 ${
          dark ? 'text-mist-300' : 'text-slate-600'
        }`}
      >
        {active.subtitle}
      </p>

      <PitBoundary>
        <Suspense fallback={<div className="h-[34rem]" aria-hidden="true" />}>
          <SkillPit labels={active.labels} />
        </Suspense>
      </PitBoundary>

      <p className="sr-only">{`${active.title}: ${active.labels.join(', ')}`}</p>
    </div>
  )
}