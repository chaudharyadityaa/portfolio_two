import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowDown, ArrowRight, ArrowUpRight, Download, MapPin } from 'lucide-react'
import FloatingCard from '../components/FloatingCard.tsx'
import PaintInk from '../components/PaintInk.tsx'
import { useElementSubmerged } from '../hooks/usePaintSubmerged.ts'
import { profile, stats } from '../data/profile.ts'
import { INTRO_DURATION, playIntro } from '../lib/intro.ts'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const buttonsRef = useRef<HTMLDivElement>(null)
  const buttonsDark = useElementSubmerged(buttonsRef)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-hero]', {
          y: 26,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.085,
          delay: playIntro ? INTRO_DURATION - 0.35 : 0.05,
        })

        gsap.to('[data-hero-content]', {
          y: -48,
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section
      id="home"
      ref={root}
      className="relative flex min-h-[100svh] items-center pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto w-full max-w-6xl px-5">
        {/* Leave generous right breathing room so the top-right 3D paint bucket & stream shine */}
        <div data-hero-content className="max-w-3xl pr-8 sm:pr-0 lg:max-w-[46rem]">
          <div data-hero>
            <span className="floating-surface inline-flex items-center gap-2.5 rounded-full px-4 py-2 font-mono text-xs text-slate-600">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-slate-900 opacity-50 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-slate-900" />
              </span>
              {profile.availability}
            </span>
          </div>

          <div data-hero>
            <PaintInk>
              <p
                className="mt-8 font-mono text-xs font-medium tracking-[0.26em] text-slate-600 uppercase sm:text-sm"
              >
                {profile.role}
              </p>

              <h1
                className="mt-3 font-display text-[clamp(2.1rem,7.4vw,5.25rem)] leading-[1.02] font-extrabold tracking-tight text-slate-900 uppercase"
              >
                {profile.name}
              </h1>
            </PaintInk>
          </div>

          <div data-hero>
            <PaintInk>
              <p
                className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl"
              >
                {profile.intro}
              </p>

              <p
                className="mt-4 inline-flex items-center gap-2 font-mono text-xs text-slate-400"
              >
                <MapPin size={14} aria-hidden="true" />
                {profile.location}
              </p>
            </PaintInk>
          </div>

          <div ref={buttonsRef} data-hero className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href={profile.resumeUrl}
              download="Aditya_Chaudhary_Resume.pdf"
              className={`magnetic-btn inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold shadow-[0_14px_32px_-10px_rgba(12,13,16,0.38)] transition-all ${
                buttonsDark ? 'bg-white text-ink-950 hover:bg-mist-300' : 'bg-slate-900 text-white hover:bg-slate-900/90'
              }`}
            >
              <Download size={17} aria-hidden="true" />
              Download Resume
            </a>

            <a
              href="#projects"
              className="floating-surface magnetic-btn inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-slate-900"
            >
              View Projects
              <ArrowRight size={17} aria-hidden="true" />
            </a>

            <a
              href="#contact"
              className={`magnetic-btn inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold transition-colors ${
                buttonsDark ? 'text-mist-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Contact
            </a>
          </div>

          <div data-hero>
            <PaintInk>
              <div className="mt-7 flex flex-wrap items-center gap-6 text-sm font-medium">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-slate-600 transition-colors hover:text-slate-900"
                >
                  GitHub <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-slate-600 transition-colors hover:text-slate-900"
                >
                  LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </PaintInk>
          </div>

          <dl data-hero className="mt-10 grid max-w-xl grid-cols-3 gap-2.5 sm:mt-12 sm:gap-4">
            {stats.map((stat) => (
              <FloatingCard
                key={stat.label}
                padding="px-3 py-3 sm:px-5 sm:py-4"
                tiltMax={2.5}
                threshold={0.75}
                className="rounded-2xl"
              >
                <div className="flex flex-col-reverse">
                  <dt className="mt-1 font-mono text-xs text-slate-500 group-data-[submerged=true]/card:text-mist-300 transition-colors duration-[800ms]">
                    {stat.label}
                  </dt>
                  <dd className="font-display text-2xl font-extrabold tracking-tight text-slate-900 group-data-[submerged=true]/card:text-white sm:text-3xl transition-colors duration-[800ms]">
                    {stat.value}
                  </dd>
                </div>
              </FloatingCard>
            ))}
          </dl>

          <div data-hero className="mt-12 hidden items-center gap-2 font-mono text-[11px] tracking-widest text-slate-400 uppercase sm:inline-flex">
            <ArrowDown size={13} aria-hidden="true" className="animate-bounce motion-reduce:animate-none" />
            <span>Scroll to pour</span>
          </div>
        </div>
      </div>
    </section>
  )
}