import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { subscribePaint } from '../lib/paintState.ts'
import type { PaintSnapshot } from '../lib/paintState.ts'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const words = [
  'Java 21',
  'Spring Boot',
  'Microservices',
  'React',
  'TypeScript',
  'PostgreSQL',
  'Docker',
  'AWS',
  'Kafka',
  'Redis',
  'Testing',
]

interface RowProps {
  name: 'a' | 'b'
  outline?: boolean
  tone: 'light' | 'dark'
}

function Row({ name, outline = false, tone }: RowProps) {
  const fillStyle =
    tone === 'dark' ? { color: 'rgba(245, 246, 248, 0.92)' } : { color: 'rgba(12, 13, 16, 0.9)' }

  const outlineStyle =
    tone === 'dark'
      ? { color: 'transparent', WebkitTextStroke: '1.25px rgba(255, 255, 255, 0.25)' }
      : { color: 'transparent', WebkitTextStroke: '1.25px rgba(12, 13, 16, 0.24)' }

  return (
    <div data-row={name} className="flex w-max items-center gap-8 whitespace-nowrap">
      {Array.from({ length: 3 }).map((_, copy) =>
        words.map((word) => (
          <span key={`${copy}-${word}`} className="flex items-center gap-8">
            <span
              className="font-display text-5xl font-extrabold tracking-tight uppercase sm:text-7xl"
              style={outline ? outlineStyle : fillStyle}
            >
              {word}
            </span>
            <span
              className={`text-lg ${tone === 'dark' ? 'text-white/30' : 'text-slate-900/25'}`}
            >
              ●
            </span>
          </span>
        )),
      )}
    </div>
  )
}

export default function TechMarquee() {
  const root = useRef<HTMLDivElement>(null)
  const darkLayerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const range = () => ({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        })
        gsap.fromTo('[data-row="a"]', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: range() })
        gsap.fromTo('[data-row="b"]', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: range() })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  useEffect(() => {
    const update = (snapshot: PaintSnapshot) => {
      const el = root.current
      const overlay = darkLayerRef.current
      if (!el || !overlay) return

      const rect = el.getBoundingClientRect()
      const cutPx = Math.max(0, Math.min(rect.height + 2, snapshot.surfaceViewportY - rect.top))
      overlay.style.clipPath = `inset(${cutPx.toFixed(1)}px 0 0 0)`
    }
    return subscribePaint(update)
  }, [])

  return (
    <div ref={root} aria-hidden="true" className="relative z-10 overflow-hidden py-10">
      <div className="space-y-3">
        <Row name="a" tone="light" />
        <Row name="b" outline tone="light" />
      </div>
      <div
        ref={darkLayerRef}
        style={{ clipPath: 'inset(100% 0 0 0)' }}
        className="pointer-events-none absolute inset-x-0 top-10 space-y-3"
      >
        <Row name="a" tone="dark" />
        <Row name="b" outline tone="dark" />
      </div>
    </div>
  )
}
