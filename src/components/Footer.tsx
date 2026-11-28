import { ArrowUp } from 'lucide-react'
import { profile } from '../data/profile.ts'
import FooterBucketSlot from './FooterBucketSlot.tsx'

export default function Footer() {
  return (
    <footer className="relative z-10 pb-12 text-mist-300">
      <FooterBucketSlot />
      <div className="mx-auto mt-6 flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm sm:flex-row">
        <p className="text-center text-mist-500 sm:text-left">
          © {new Date().getFullYear()} {profile.name}. Crafted with React, TypeScript, GSAP &amp;
          Three.js.
        </p>
        <a
          href="#home"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-4 py-2 text-xs font-medium text-mist-100 transition-colors hover:bg-white hover:text-ink-950"
        >
          Back to top <ArrowUp size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}