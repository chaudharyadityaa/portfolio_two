import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { getPaintSnapshot, subscribePaint } from '../lib/paintState.ts'
import type { PaintSnapshot } from '../lib/paintState.ts'

/**
 * True once the rising black paint has passed a card's trigger line (`threshold` = fraction of the
 * card's height from its top). Cards are opaque, so they stay readable whichever side they are on,
 * and each card changes colour on its own as the liquid edge sweeps past it. A small hysteresis
 * band stops a card flickering when the edge rests right at its trigger line.
 */
export function usePaintSubmerged(ref: RefObject<HTMLElement | null>, threshold = 0.45): boolean {
  const [submerged, setSubmerged] = useState(false)
  // Cards far off screen skip the layout measurement, which keeps scrolling smooth on phones
  const nearScreen = useRef(true)

  useEffect(() => {
    const check = (snapshot: PaintSnapshot) => {
      const el = ref.current
      if (!el) return

      if (snapshot.fill >= 0.96) {
        setSubmerged((prev) => (prev ? prev : true))
        return
      }
      if (snapshot.fill <= 0.02) {
        setSubmerged((prev) => (prev ? false : prev))
        return
      }

      if (!nearScreen.current) return

      const rect = el.getBoundingClientRect()
      const triggerY = rect.top + rect.height * threshold
      setSubmerged((prev) => {
        if (!prev && triggerY >= snapshot.surfaceViewportY + 8) return true
        if (prev && triggerY < snapshot.surfaceViewportY - 8) return false
        return prev
      })
    }

    const el = ref.current
    let observer: IntersectionObserver | null = null
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          nearScreen.current = entry.isIntersecting
          if (entry.isIntersecting) check(getPaintSnapshot())
        },
        { rootMargin: '200px 0px' },
      )
      observer.observe(el)
    }

    const unsubscribe = subscribePaint(check)
    return () => {
      unsubscribe()
      observer?.disconnect()
    }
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