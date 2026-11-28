import { useMediaQuery } from '../hooks/useMediaQuery.ts'

const FLIGHT_PATH = 'M 0 0 C 150 -110, 300 30, 470 -120 S 760 -300, 900 -470'

interface PaperPlaneProps {
  active: boolean
  onDone: () => void
}

/**
 * A little 3D paper plane that takes off from the send button and banks away into the distance.
 * It follows a curved path (CSS motion path) while its body rolls in perspective, and leaves a
 * dotted trail behind it. Skipped for visitors who prefer reduced motion.
 */
export default function PaperPlane({ active, onDone }: PaperPlaneProps) {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  if (!active || reduceMotion) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-4 left-28 z-20 h-0 w-0"
      style={{ perspective: '900px' }}
    >
      <svg width="1" height="1" className="plane-trail absolute top-0 left-0 overflow-visible">
        <defs>
          <mask id="plane-trail-mask" maskUnits="userSpaceOnUse" x="-50" y="-600" width="1100" height="700">
            <path
              d={FLIGHT_PATH}
              fill="none"
              stroke="white"
              strokeWidth="14"
              pathLength={100}
              className="plane-reveal"
            />
          </mask>
        </defs>
        <path
          d={FLIGHT_PATH}
          fill="none"
          stroke="rgba(245,246,248,0.55)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="1 7"
          mask="url(#plane-trail-mask)"
        />
      </svg>

      <div
        className="plane-fly absolute top-0 left-0 h-0 w-0"
        onAnimationEnd={(event) => {
          if (event.animationName === 'plane-flight') onDone()
        }}
      >
        <svg
          viewBox="0 0 64 64"
          width="56"
          height="56"
          className="plane-bank absolute -top-7 -left-7"
          fill="none"
        >
          <polygon points="4,10 60,32 18,32" fill="#f5f6f8" />
          <polygon points="4,54 60,32 18,32" fill="#aab0c0" />
          <polygon points="18,32 34,32 4,54" fill="#7e8496" />
        </svg>
      </div>
    </div>
  )
}