import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { markIntroSeen, playIntro } from '../lib/intro.ts'

gsap.registerPlugin(useGSAP)

export default function Preloader() {
  const [done, setDone] = useState(!playIntro)
  const root = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (done) return
      const html = document.documentElement
      html.style.overflow = 'hidden'

      const counter = { value: 0 }
      const timeline = gsap.timeline({
        onComplete: () => {
          html.style.overflow = ''
          markIntroSeen()
          setDone(true)
        },
      })

      timeline
        .to(
          counter,
          {
            value: 100,
            duration: 0.95,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(counter.value))
            },
          },
          0,
        )
        .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: 0.95, ease: 'power2.inOut' }, 0)
        .to('[data-intro-content]', { opacity: 0, y: -16, duration: 0.28, ease: 'power2.in' }, 1.15)
        .to(root.current, { yPercent: -100, duration: 0.75, ease: 'power4.inOut' }, 1.15)

      return () => {
        html.style.overflow = ''
      }
    },
    { scope: root, dependencies: [done] },
  )

  if (done) return null

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[100] grid place-items-center bg-white text-slate-900"
    >
      <div data-intro-content className="w-60 text-center">
        <p className="font-mono text-xs tracking-[0.28em] text-slate-600 uppercase">
          Aditya Chaudhary
        </p>
        <p className="mt-4 font-display text-6xl font-extrabold tracking-tight text-slate-900">
          <span ref={count}>0</span>
          <span className="text-slate-400">%</span>
        </p>
        <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-slate-900/10">
          <div ref={bar} className="h-full origin-left bg-slate-900" />
        </div>
      </div>
    </div>
  )
}
