import { ArrowUpRight, Code, Download, Link2, Mail, MapPin } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import ContactForm from '../components/ContactForm.tsx'
import ContactMarquee from '../components/ContactMarquee.tsx'
import CopyButton from '../components/CopyButton.tsx'
import FloatingCard from '../components/FloatingCard.tsx'
import Reveal from '../components/Reveal.tsx'
import SectionHeading from '../components/SectionHeading.tsx'
import { profile } from '../data/profile.ts'

interface Channel {
  label: string
  value: string
  icon: LucideIcon
  href?: string
  external?: boolean
  copy?: boolean
}

const channels: Channel[] = [
  { label: 'Email', value: profile.email, icon: Mail, href: `mailto:${profile.email}`, copy: true },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/adityachaudhary01',
    icon: Link2,
    href: profile.linkedin,
    external: true,
  },
  {
    label: 'GitHub',
    value: 'github.com/chaudharyadityaa',
    icon: Code,
    href: profile.github,
    external: true,
  },
  { label: 'Location', value: profile.location, icon: MapPin },
]

export default function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-24 pt-28 pb-20 text-mist-100 sm:pt-36">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="05"
            eyebrow="Contact"
            title="Let's build something together."
            description="Open to software developer, full-stack and data analyst roles. Send a note below or reach me directly."
            forceDark
          />
        </Reveal>
      </div>

      <ContactMarquee />

      <div className="mx-auto max-w-6xl px-5">
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_1.22fr] lg:gap-10">
          <Reveal className="space-y-5">
            <p className="inline-flex items-center gap-2.5 rounded-full bg-white/[0.08] px-4 py-2 font-mono text-xs text-mist-100">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-white" />
              </span>
              Available for new opportunities
            </p>

            <ul className="space-y-3.5">
              {channels.map((channel) => {
                const Icon = channel.icon
                const linkClass =
                  'flex min-w-0 flex-1 items-center gap-4 after:absolute after:inset-0 after:content-[""]'
                const body = (
                  <>
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/[0.08] text-white transition-transform duration-500 group-hover/card:scale-110">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[11px] tracking-wider text-mist-500 uppercase">
                        {channel.label}
                      </span>
                      <span className="mt-0.5 block font-display text-base font-bold break-words text-mist-100 sm:text-lg">
                        {channel.value}
                      </span>
                    </span>
                    {channel.external && (
                      <ArrowUpRight
                        size={19}
                        aria-hidden="true"
                        className="shrink-0 text-mist-500 transition-transform duration-300 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:text-white"
                      />
                    )}
                  </>
                )

                return (
                  <li key={channel.label}>
                    <FloatingCard padding="p-4 sm:p-5" tiltMax={2.5} threshold={0.99}>
                      {channel.href ? (
                        <div className="flex items-center gap-4">
                          <a
                            href={channel.href}
                            {...(channel.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                            className={linkClass}
                          >
                            {body}
                          </a>
                          {channel.copy && (
                            <span className="relative z-10">
                              <CopyButton value={channel.value} label={channel.label.toLowerCase()} />
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-4">{body}</div>
                      )}
                    </FloatingCard>
                  </li>
                )
              })}
            </ul>

            <div className="pt-2">
              <a
                href={profile.resumeUrl}
                download="Aditya_Chaudhary_Resume.pdf"
                className="magnetic-btn inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-mist-300"
              >
                <Download size={17} aria-hidden="true" />
                Download Resume (PDF)
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <FloatingCard padding="p-7 sm:p-9" tiltMax={1.8} threshold={0.99}>
              <ContactForm />
            </FloatingCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
