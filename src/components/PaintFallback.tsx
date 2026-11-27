import { useEffect, useRef } from 'react'
import { subscribePaint } from '../lib/paintState.ts'
import type { PaintSnapshot } from '../lib/paintState.ts'

/**
 * Lightweight SVG fallback for devices without WebGL or when 3D effects are toggled off.
 * Preserves the exact scroll-driven black paint takeover aesthetic with zero WebGL overhead.
 */
export default function PaintFallback() {
  const pathRef = useRef<SVGPathElement>(null)
  const streamRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const update = (snapshot: PaintSnapshot) => {
      const fill = snapshot.fill
      const baseY = (1 - fill) * 100
      const amp = fill > 0.96 ? 0 : 2.4

      if (pathRef.current) {
        const y0 = baseY + amp * 0.6
        const y1 = baseY - amp
        const y2 = baseY + amp * 0.9
        const y3 = baseY - amp * 0.7
        const y4 = baseY + amp * 0.5
        pathRef.current.setAttribute(
          'd',
          `M 0 ${y0} C 20 ${y1}, 40 ${y2}, 60 ${y3} C 75 ${y1}, 88 ${y4}, 100 ${baseY} L 100 105 L 0 105 Z`,
        )
      }

      if (streamRef.current) {
        const streamBottom = Math.max(12, Math.min(100, baseY + 2))
        streamRef.current.setAttribute(
          'd',
          `M 91 10.5 Q 87 ${(10.5 + streamBottom) * 0.5} 87 ${streamBottom}`,
        )
      }
    }

    return subscribePaint(update)
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="size-full"
      >
        <defs>
          <linearGradient id="paint-bucket-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e4e7ee" />
            <stop offset="50%" stopColor="#b2b8c4" />
            <stop offset="100%" stopColor="#7a808d" />
          </linearGradient>
        </defs>

        {/* Rising glossy black liquid body */}
        <path ref={pathRef} d="M 0 94 L 100 94 L 100 105 L 0 105 Z" fill="#060609" />

        {/* Pouring paint stream */}
        <path
          ref={streamRef}
          d="M 91 10.5 Q 87 52 87 95"
          fill="none"
          stroke="#060609"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>

      {/* Crisp tilted vector bucket in top-right */}
      <svg
        viewBox="0 0 120 120"
        className="absolute top-3 right-3 size-24 sm:top-5 sm:right-6 sm:size-32"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bucket-body-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9aa1ae" />
            <stop offset="40%" stopColor="#ebedf2" />
            <stop offset="100%" stopColor="#6f7582" />
          </linearGradient>
        </defs>
        <g transform="translate(62 56) rotate(-36) translate(-60 -60)">
          <path
            d="M 32 34 L 88 34 L 82 96 C 82 101 38 101 38 96 Z"
            fill="url(#bucket-body-grad)"
          />
          <ellipse cx="60" cy="34" rx="28" ry="8" fill="#07070a" stroke="#d9dde6" strokeWidth="3" />
          <path
            d="M 32 34 Q 28 38 29 45"
            fill="none"
            stroke="#060609"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  )
}
