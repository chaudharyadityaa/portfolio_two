import type { CSSProperties } from 'react'
import { ArrowUpRight, Check, Layers3 } from 'lucide-react'
import type { Project } from '../data/projects.ts'
import FloatingCard from './FloatingCard.tsx'
import MicroservicesArt from './MicroservicesArt.tsx'
import Reveal from './Reveal.tsx'

interface ProjectCardProps {
  project: Project
  index: number
  flip: boolean
}

export default function ProjectCard({ project, index, flip }: ProjectCardProps) {
  const { cover } = project
  const number = String(index + 1).padStart(2, '0')

  return (
    <Reveal>
      <FloatingCard as="article" padding="p-6 sm:p-8 lg:p-10" tiltMax={2.2} threshold={0.42} clip={false}>
        <div className="preserve-3d grid items-center gap-8 lg:grid-cols-[1.12fr_1fr] lg:gap-12">
          {/* Project visual / interactive diagram */}
          <div
            className={`preserve-3d -mt-14 sm:-mt-16 lg:mt-0 ${
              flip ? 'lg:order-2 lg:-mr-16' : 'lg:-ml-16'
            }`}
          >
            <div
              style={{ '--tilt-r': flip ? '1.4deg' : '-1.4deg' } as CSSProperties}
              className="project-media overflow-hidden rounded-2xl bg-ink-900 shadow-[0_44px_90px_-22px_rgba(12,13,16,0.55)] group-data-[submerged=true]/card:shadow-[0_44px_90px_-22px_rgba(0,0,0,0.95)] transition-colors duration-[800ms]"
            >
              <div className="flex items-center justify-between bg-ink-950/60 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-white/25" />
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-white/15" />
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-white/10" />
                </div>
                <span className="truncate font-mono text-[11px] text-mist-300">
                  {project.frameLabel}
                </span>
              </div>

              <div className="overflow-hidden">
                {cover.type === 'image' ? (
                  <img
                    src={cover.src}
                    alt={cover.alt}
                    width={1600}
                    height={900}
                    loading="lazy"
                    className="aspect-video w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.03]"
                  />
                ) : (
                  <div className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.02]">
                    <MicroservicesArt />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Editorial project breakdown */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs tracking-widest text-slate-400 group-data-[submerged=true]/card:text-mist-500 transition-colors duration-[800ms]">
                PROJECT {number}
              </span>
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-slate-400/50 group-data-[submerged=true]/card:bg-white/25 transition-colors duration-[800ms]"
              />
              <p className="font-mono text-xs text-slate-600 group-data-[submerged=true]/card:text-mist-300 transition-colors duration-[800ms]">
                {project.period}
              </p>
              <span className="rounded-full bg-slate-900/6 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-slate-900 uppercase transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-mist-100">
                {project.status}
              </span>
            </div>

            <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-white sm:text-4xl">
              {project.name}
            </h3>
            <p className="mt-1.5 text-base font-medium text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300 sm:text-lg">
              {project.tagline}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300 sm:text-base">
              {project.description}
            </p>

            <div className="mt-6">
              <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-slate-400 uppercase group-data-[submerged=true]/card:text-mist-500 transition-colors duration-[800ms]">
                <Layers3 size={13} aria-hidden="true" />
                Architecture &amp; Engineering
              </p>
              <ul className="mt-3 space-y-2.5">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex gap-3 text-sm leading-relaxed text-slate-600 transition-colors duration-[800ms] group-data-[submerged=true]/card:text-mist-300"
                  >
                    <Check
                      size={16}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-slate-900 group-data-[submerged=true]/card:text-white transition-colors duration-[800ms]"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="mt-6 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full bg-slate-900/[0.05] px-3 py-1 font-mono text-xs text-slate-700 transition-colors duration-[800ms] group-data-[submerged=true]/card:bg-white/[0.08] group-data-[submerged=true]/card:text-mist-300"
                >
                  {tech}
                </li>
              ))}
            </ul>

            {(project.liveUrl || project.repoUrl) && (
              <div className="mt-7 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="magnetic-btn inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-[800ms] hover:bg-slate-900/85 group-data-[submerged=true]/card:bg-white group-data-[submerged=true]/card:text-ink-950 group-data-[submerged=true]/card:hover:bg-mist-300"
                  >
                    Live demo <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="magnetic-btn inline-flex items-center gap-2 rounded-full bg-slate-900/[0.06] px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors duration-[800ms] hover:bg-slate-900/12 group-data-[submerged=true]/card:bg-white/10 group-data-[submerged=true]/card:text-white group-data-[submerged=true]/card:hover:bg-white/16"
                  >
                    Source code <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </FloatingCard>
    </Reveal>
  )
}