import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useFixedPointSubmerged } from '../hooks/usePaintSubmerged.ts'
import { scrollToTarget } from '../lib/scroll.ts'

const RADIUS = 20
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false)
  const ring = useRef<SVGCircleElement>(null)
  const submerged = useFixedPointSubmerged(-44)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (ring.current) {
        ring.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress))
      }
      setVisible(window.scrollY > 420)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  const goTop = () => {
    const home = document.getElementById('home')
    if (home) scrollToTarget(home)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-submerged={submerged ? 'true' : 'false'}
      className={`floating-surface magnetic-btn fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          strokeWidth="1.5"
          className={submerged ? 'stroke-white/12' : 'stroke-slate-900/10'}
        />
        <circle
          ref={ring}
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          className={submerged ? 'stroke-white' : 'stroke-slate-900'}
        />
      </svg>
      <ArrowUp size={17} aria-hidden="true" />
    </button>
  )
}
