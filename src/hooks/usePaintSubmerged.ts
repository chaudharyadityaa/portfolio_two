import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { subscribePaint } from '../lib/paintState.ts'
import type { PaintSnapshot } from '../lib/paintState.ts'

/**
 * Cards stay light and opaque while the paint crosses behind them (they float above it, so their
 * text can never become unreadable mid-wave). Once the paint has taken over the whole screen they
 * switch to the dark surface. `threshold >= 0.99` is used for the contact cards, which switch
 * slightly earlier so the closing section is already fully dark.
 * Only triggers a state update when the boolean flips, keeping scrolling smooth.
 */
export function usePaintSubmerged(threshold = 0.45): boolean {
  const [submerged, setSubmerged] = useState(false)

  useEffect(() => {
    const enter = threshold >= 0.99 ? 0.9 : 0.97
    const leave = enter - 0.04

    const check = (snapshot: PaintSnapshot) => {
      setSubmerged((prev) => {
        if (!prev && snapshot.fill >= enter) return true
        if (prev && snapshot.fill <= leave) return false
        return prev
      })
    }

    return subscribePaint(check)
  }, [threshold])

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

/**
 * True while the paint surface has passed the vertical centre of an element, so a single element
 * (like a button) can swap to light ink the moment the black liquid reaches it.
 */
export function useElementSubmerged(ref: RefObject<HTMLElement | null>): boolean {
  const [submerged, setSubmerged] = useState(false)

  useEffect(() => {
    const check = (snapshot: PaintSnapshot) => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const next = rect.top + rect.height / 2 >= snapshot.surfaceViewportY
      setSubmerged((prev) => (prev === next ? prev : next))
    }
    return subscribePaint(check)
  }, [ref])

  return submerged
}