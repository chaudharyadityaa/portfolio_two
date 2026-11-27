import { useEffect, useState } from 'react'
import {
  Briefcase,
  Download,
  FolderKanban,
  Layers,
  Mail,
  Menu,
  PaintRoller,
  User,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { navItems, profile } from '../data/profile.ts'
import type { NavItem } from '../data/profile.ts'
import { useFixedPointSubmerged } from '../hooks/usePaintSubmerged.ts'

const navIcons: Record<NavItem['icon'], LucideIcon> = {
  about: User,
  experience: Briefcase,
  skills: Layers,
  projects: FolderKanban,
  contact: Mail,
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const darkNav = useFixedPointSubmerged(44)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const sections = navItems
      .map((item) => document.querySelector(item.href))
      .filter((el): el is Element => el !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`)
        }
      },
      { rootMargin: '-42% 0px -48% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 px-4 sm:top-5 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between md:justify-start">
        <nav
          aria-label="Primary"
          data-submerged={darkNav ? 'true' : 'false'}
          className="floating-nav pointer-events-auto flex items-center gap-1.5 rounded-full px-3 py-2 sm:gap-2 sm:px-4"
        >
          {/* Brand mark with rolling paint-roller icon */}
          <a
            href="#home"
            className="group/nav magnetic-btn inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 font-display text-sm font-extrabold tracking-tight sm:text-base"
          >
            <span className="nav-roller-stage nav-roller-track flex size-6 items-center justify-center">
              <span className="nav-roller-icon">
                <PaintRoller size={16} strokeWidth={2.2} aria-hidden="true" />
              </span>
            </span>
            <span>AC</span>
          </a>

          <span
            aria-hidden="true"
            className={`mx-1 hidden h-4 w-px md:block ${
              darkNav ? 'bg-white/15' : 'bg-slate-900/10'
            }`}
          />

          {/* Desktop floating links with physical rolling icons */}
          <ul className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = navIcons[item.icon]
              const isActive = active === item.href
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group/nav magnetic-btn relative inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-300 ${
                      isActive
                        ? darkNav
                          ? 'bg-white/12 text-white'
                          : 'bg-slate-900/8 text-slate-900'
                        : darkNav
                          ? 'text-mist-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="nav-roller-stage nav-roller-track flex size-4 items-center justify-center">
                      <span className="nav-roller-icon">
                        <Icon size={15} strokeWidth={2} aria-hidden="true" />
                      </span>
                    </span>
                    <span className="transition-transform duration-300 group-hover/nav:translate-x-0.5">
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full transition-all duration-300 ${
                        darkNav ? 'bg-white' : 'bg-slate-900'
                      } ${isActive ? 'scale-100 opacity-100' : 'w-0 scale-0 opacity-0'}`}
                    />
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Resume shortcut pill inside navbar on larger screens */}
          <a
            href={profile.resumeUrl}
            download="Aditya_Chaudhary_Resume.pdf"
            className={`group/nav magnetic-btn ml-1 hidden items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide uppercase transition-colors duration-300 lg:inline-flex ${
              darkNav
                ? 'bg-white text-ink-950 hover:bg-mist-300'
                : 'bg-slate-900 text-white hover:bg-slate-900/85'
            }`}
          >
            <span className="nav-roller-stage flex size-4 items-center justify-center">
              <span className="nav-roller-icon">
                <Download size={13} strokeWidth={2.2} aria-hidden="true" />
              </span>
            </span>
            <span>Resume</span>
          </a>

          {/* Mobile menu toggle (top-left, clear of the top-right 3D bucket) */}
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </nav>
      </div>

      {/* Mobile floating drawer */}
      {open && (
        <div
          id="mobile-menu"
          data-submerged={darkNav ? 'true' : 'false'}
          className="floating-surface pointer-events-auto mt-3 max-w-xs rounded-3xl p-4 md:hidden"
        >
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = navIcons[item.icon]
              const isActive = active === item.href
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`group/nav flex items-center justify-between rounded-2xl px-4 py-3 font-display text-lg font-bold transition-colors ${
                      isActive
                        ? darkNav
                          ? 'bg-white/10 text-white'
                          : 'bg-slate-900/6 text-slate-900'
                        : darkNav
                          ? 'text-mist-300 hover:bg-white/5 hover:text-white'
                          : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="nav-roller-stage flex size-5 items-center justify-center">
                        <span className="nav-roller-icon">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                      </span>
                      {item.label}
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className={`size-2 rounded-full ${darkNav ? 'bg-white' : 'bg-slate-900'}`}
                      />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 pt-2">
            <a
              href={profile.resumeUrl}
              download="Aditya_Chaudhary_Resume.pdf"
              onClick={() => setOpen(false)}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold ${
                darkNav ? 'bg-white text-ink-950' : 'bg-slate-900 text-white'
              }`}
            >
              <Download size={16} aria-hidden="true" />
              Download Resume
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
