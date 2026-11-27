import { useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery.ts'
import { usePaintSubmerged } from '../hooks/usePaintSubmerged.ts'

interface FloatingCardProps {
  children: ReactNode
  className?: string
  padding?: string
  tiltMax?: number
  threshold?: number
  as?: 'div' | 'article' | 'section'
  /** Clip children to the card shape. Turn off to let content (e.g. project images) pop out of the card. */
  clip?: boolean
  /** 'water' makes the card drift slowly in all directions, hovered or not. */
  drift?: 'bob' | 'water'
}

/**
 * Elevated borderless physical card that floats above the white/black liquid background
 * and smoothly adapts its surface & typography polarity as the black paint rises beneath it.
 */
export default function FloatingCard({
  children,
  className = '',
  padding = 'p-6 sm:p-8',
  tiltMax = 3.2,
  threshold = 0.45,
  as: Tag = 'div',
  clip = true,
  drift = 'bob',
}: FloatingCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Random phase so neighbouring cards bob out of sync
  const [bobDelay] = useState(() => -(Math.random() * 12))
  const [driftDuration] = useState(() => 10 + Math.random() * 5)
  const submerged = usePaintSubmerged(ref, threshold)
  const hasMouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const tiltEnabled = hasMouse && !reduceMotion && tiltMax > 0

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || !tiltEnabled) return
    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height

    el.style.setProperty('--rx', `${((0.5 - y) * tiltMax * 2).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${((x - 0.5) * tiltMax * 2).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
  }

  const handlePointerLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  return (
    <Tag
      ref={ref}
      data-submerged={submerged ? 'true' : 'false'}
      style={
        {
          '--bob-delay': `${bobDelay.toFixed(2)}s`,
          '--drift-dur': `${driftDuration.toFixed(2)}s`,
        } as CSSProperties
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group/card floating-surface floating-tilt ${drift === 'water' ? 'floating-drift' : ''} relative z-10 ${clip ? 'overflow-hidden' : ''} rounded-3xl ${padding} ${className}`}
    >
      <span className="floating-dark-layer" aria-hidden="true" />
      <span className="floating-sheen" aria-hidden="true" />
      <div className="preserve-3d relative z-10">{children}</div>
    </Tag>
  )
}