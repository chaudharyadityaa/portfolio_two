import { Component, lazy, Suspense, useRef, useState } from 'react'
import { ArrowDown, CloudRain } from 'lucide-react'
import type { ReactNode } from 'react'
import { useElementSubmerged } from '../hooks/usePaintSubmerged.ts'
import { skillGroups } from '../data/skills.ts'

const SkillPit = lazy(() => import('./SkillPit.tsx'))

interface Tab {
  id: string
  title: string
  subtitle: string
  labels: string[]
}

const TABS: Tab[] = skillGroups.map((group) => ({
  id: group.icon,
  title: group.title,
  subtitle: group.subtitle,
  labels: group.items,
}))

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
  // Nothing rains (and no 3D code is loaded) until the visitor picks a category
  const [activeId, setActiveId] = useState<string | null>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const dark = useElementSubmerged(tabsRef)
  const active = TABS.find((tab) => tab.id === activeId) ?? null

  return (
    <div>
      {!active && (
        <p
          className={`mb-4 inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] uppercase transition-colors duration-500 ${
            dark ? 'text-mist-300' : 'text-slate-600'
          }`}
        >
          <ArrowDown size={14} aria-hidden="true" className="animate-bounce motion-reduce:animate-none" />
          Click any category to make the skills rain
        </p>
      )}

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

      {active ? (
        <>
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
        </>
      ) : (
        <div className="grid h-[34rem] place-items-center">
          <div className="flex flex-col items-center gap-4 text-center">
            <button
              type="button"
              onClick={() => setActiveId(TABS[0].id)}
              className={`magnetic-btn inline-flex items-center gap-2.5 rounded-full px-7 py-4 font-display text-base font-extrabold tracking-tight shadow-[0_18px_40px_-14px_rgba(12,13,16,0.45)] transition-colors duration-500 ${
                dark ? 'bg-white text-ink-950 hover:bg-mist-300' : 'bg-slate-900 text-white hover:bg-slate-900/90'
              }`}
            >
              <CloudRain size={20} aria-hidden="true" />
              Click here to make it rain
            </button>
            <p
              className={`font-mono text-xs transition-colors duration-500 ${
                dark ? 'text-mist-500' : 'text-slate-400'
              }`}
            >
              or pick any category above
            </p>
          </div>
        </div>
      )}
    </div>
  )
}