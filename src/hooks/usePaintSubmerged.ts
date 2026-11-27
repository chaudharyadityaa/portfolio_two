import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { subscribePaint } from '../lib/paintState.ts'
import type { PaintSnapshot } from '../lib/paintState.ts'

/**
 * Tracks whether an element's visual center has been reached by the rising black paint.
 * Only triggers a state update when the boolean flips, keeping scrolling at 60fps.
 */
export function usePaintSubmerged(
  ref: RefObject<HTMLElement | null>,
  threshold = 0.45,
): boolean {
  const [submerged, setSubmerged] = useState(false)

  useEffect(() => {
    const check = (snapshot: PaintSnapshot) => {
      const el = ref.current
      if (!el) return

      // Once paint has essentially covered the viewport, everything is submerged.
      if (snapshot.fill >= 0.96) {
        setSubmerged((prev) => (prev ? prev : true))
        return
      }
      if (snapshot.fill <= 0.02) {
        setSubmerged((prev) => (prev ? false : prev))
        return
      }

      const rect = el.getBoundingClientRect()
      const triggerY = rect.top + rect.height * threshold
      const next = triggerY >= snapshot.surfaceViewportY
      setSubmerged((prev) => (prev === next ? prev : next))
    }

    return subscribePaint(check)
  }, [ref, threshold])

  return submerged
}

/**
 * Tracks whether a fixed viewport coordinate (measured from top in px, or negative from bottom)
 * is currently submerged under the black paint surface.
 */
export function useFixedPointSubmerged(yFromTop: number): boolean {
  const [submerged, setSubmerged] = useState(false)

  useEffect(() => {
    const check = (snapshot: PaintSnapshot) => {
      const targetY = yFromTop < 0 ? window.innerHeight + yFromTop : yFromTop
      const next = targetY >= snapshot.surfaceViewportY
      setSubmerged((prev) => (prev === next ? prev : next))
    }
    return subscribePaint(check)
  }, [yFromTop])

  return submerged
}
