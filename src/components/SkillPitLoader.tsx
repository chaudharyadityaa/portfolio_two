import { Component, lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery.ts'
import { supportsWebGL } from '../lib/webgl.ts'

const SkillPit = lazy(() => import('./SkillPit.tsx'))

class PitBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * The interactive 3D tag pit is only mounted where it works well: a desktop-class pointer, no
 * reduced-motion preference and WebGL support. Everywhere else the skill cards below carry the
 * content on their own, and the 3D code is never even downloaded.
 */
export default function SkillPitLoader() {
  const fine = useMediaQuery('(min-width: 768px) and (hover: hover) and (pointer: fine)')
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  if (!fine || reduceMotion || !supportsWebGL()) return null

  return (
    <PitBoundary>
      <Suspense fallback={null}>
        <SkillPit />
      </Suspense>
    </PitBoundary>
  )
}