import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { subscribePaint } from '../lib/paintState.ts'
import type { PaintSnapshot } from '../lib/paintState.ts'

interface PaintInkProps {
  children: ReactNode
  className?: string
}

/**
 * Renders its children twice: dark ink on the white canvas, and a white copy that is clipped to
 * the part of the block the black paint has already reached. Letters change colour exactly along
 * the moving liquid edge, as if the paint were really behind them.
 */
export default function PaintInk({ children, className = '' }: PaintInkProps) {
  const root = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = (snapshot: PaintSnapshot) => {
      const el = root.current
      const layer = overlay.current
      if (!el || !layer) return
      const rect = el.getBoundingClientRect()
      const cut = Math.max(0, Math.min(rect.height + 2, snapshot.surfaceViewportY - rect.top))
      layer.style.clipPath = `inset(${cut.toFixed(1)}px 0 0 0)`
    }
    return subscribePaint(update)
  }, [])

  return (
    <div ref={root} className={`relative ${className}`}>
      {children}
      <div
        ref={overlay}
        aria-hidden="true"
        inert
        style={{ clipPath: 'inset(100% 0 0 0)' }}
        className="paint-ink-dark pointer-events-none absolute inset-0 select-none"
      >
        {children}
      </div>
    </div>
  )
}