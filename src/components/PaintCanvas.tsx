import { Component, lazy, Suspense, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery.ts'
import { useEffectsEnabled } from '../lib/effects.ts'
import { initPaintTracking } from '../lib/paintState.ts'
import PaintFallback from './PaintFallback.tsx'

const PaintScene = lazy(() => import('./PaintScene.tsx'))

interface BoundaryState {
  hasError: boolean
}

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false }

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

export default function PaintCanvas() {
  const effectsEnabled = useEffectsEnabled()
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [webglOk, setWebglOk] = useState(true)
  const [contextLost, setContextLost] = useState(false)

  useEffect(() => {
    initPaintTracking()
    setWebglOk(supportsWebGL())
  }, [])

  const use3D = effectsEnabled && webglOk && !contextLost

  if (!use3D) {
    return <PaintFallback />
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <WebGLErrorBoundary fallback={<PaintFallback />}>
        <Suspense fallback={<PaintFallback />}>
          <PaintScene
            animate={!reduceMotion}
            onContextError={() => setContextLost(true)}
          />
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  )
}
