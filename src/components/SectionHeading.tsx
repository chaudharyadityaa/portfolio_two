import { Fragment, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { subscribePaint } from '../lib/paintState.ts'
import type { PaintSnapshot } from '../lib/paintState.ts'

gsap.registerPlugin(useGSAP, ScrollTrigger)

interface SectionHeadingProps {
  index: string
  eyebrow: string
  title: string
  description?: string
  forceDark?: boolean
}

function HeadingContent({
  index,
  eyebrow,
  title,
  description,
  tone,
  animateWords,
}: SectionHeadingProps & { tone: 'light' | 'dark'; animateWords: boolean }) {
  const words = title.split(' ')
  const eyebrowClass = tone === 'dark' ? 'text-mist-300' : 'text-slate-600'
  const titleClass = tone === 'dark' ? 'text-mist-100' : 'text-slate-900'
  const descClass = tone === 'dark' ? 'text-mist-300' : 'text-slate-600'

  return (
    <>
      <p className={`font-mono text-xs tracking-[0.22em] uppercase ${eyebrowClass}`}>
        {index} — {eyebrow}
      </p>
      <h2
        className={`mt-3 font-display text-3xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl ${titleClass}`}
      >
        {animateWords && <span className="sr-only">{title}</span>}
        <span aria-hidden={animateWords ? 'true' : undefined}>
          {words.map((word, position) => (
            <Fragment key={`${word}-${position}`}>
              <span className="inline-block overflow-hidden pb-1 align-bottom">
                <span data-word={animateWords ? 'true' : undefined} className="inline-block">
                  {word}
                </span>
              </span>
              {position < words.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </span>
      </h2>
      {description && (
        <p className={`mt-4 text-base leading-relaxed sm:text-lg ${descClass}`}>{description}</p>
      )}
    </>
  )
}

export default function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  forceDark = false,
}: SectionHeadingProps) {
  const root = useRef<HTMLDivElement>(null)
  const darkLayerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-word="true"]', {
          yPercent: 115,
          duration: 0.9,
          ease: 'power4.out',
          stagger: 0.06,
          scrollTrigger: { trigger: root.current, start: 'top 88%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  useEffect(() => {
    if (forceDark) return

    const update = (snapshot: PaintSnapshot) => {
      const el = root.current
      const overlay = darkLayerRef.current
      if (!el || !overlay) return

      const rect = el.getBoundingClientRect()
      const cutPx = Math.max(0, Math.min(rect.height + 2, snapshot.surfaceViewportY - rect.top))
      overlay.style.clipPath = `inset(${cutPx.toFixed(1)}px 0 0 0)`
    }

    return subscribePaint(update)
  }, [forceDark])

  if (forceDark) {
    return (
      <div ref={root} className="relative z-10 max-w-2xl">
        <HeadingContent
          index={index}
          eyebrow={eyebrow}
          title={title}
          description={description}
          tone="dark"
          animateWords
        />
      </div>
    )
  }

  return (
    <div ref={root} className="relative z-10 max-w-2xl">
      {/* Dark-ink layer for white canvas above the liquid surface */}
      <HeadingContent
        index={index}
        eyebrow={eyebrow}
        title={title}
        description={description}
        tone="light"
        animateWords
      />

      {/* White-ink layer dynamically clipped to the submerged portion below the paint wave */}
      <div
        ref={darkLayerRef}
        aria-hidden="true"
        style={{ clipPath: 'inset(100% 0 0 0)' }}
        className="pointer-events-none absolute inset-0 select-none"
      >
        <HeadingContent
          index={index}
          eyebrow={eyebrow}
          title={title}
          description={description}
          tone="dark"
          animateWords
        />
      </div>
    </div>
  )
}
