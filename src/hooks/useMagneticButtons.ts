import { useEffect } from 'react'
import gsap from 'gsap'

const SELECTOR = '.magnetic-btn, a.rounded-full, button.rounded-full'

export function useMagneticButtons() {
  useEffect(() => {
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!hasMouse || reduceMotion) return

    let current: HTMLElement | null = null

    const release = (element: HTMLElement | null) => {
      if (!element) return
      gsap.to(element, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' })
    }

    const onMove = (event: PointerEvent) => {
      const target = (event.target as Element).closest<HTMLElement>(SELECTOR)
      if (target !== current) {
        release(current)
        current = target
      }
      if (!target) return

      const rect = target.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      gsap.to(target, { x: dx * 0.24, y: dy * 0.24, duration: 0.35, ease: 'power3.out', overwrite: 'auto' })
    }
    const onLeave = () => {
      release(current)
      current = null
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      release(current)
    }
  }, [])
}
