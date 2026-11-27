import FloatingControls from './components/FloatingControls.tsx'
import Footer from './components/Footer.tsx'
import Navbar from './components/Navbar.tsx'
import PaintCanvas from './components/PaintCanvas.tsx'
import Preloader from './components/Preloader.tsx'
import ScrollProgress from './components/ScrollProgress.tsx'
import ScrollToTop from './components/ScrollToTop.tsx'
import SmoothScroll from './components/SmoothScroll.tsx'
import TechMarquee from './components/TechMarquee.tsx'
import { useMagneticButtons } from './hooks/useMagneticButtons.ts'
import About from './sections/About.tsx'
import Contact from './sections/Contact.tsx'
import Experience from './sections/Experience.tsx'
import Hero from './sections/Hero.tsx'
import Projects from './sections/Projects.tsx'
import Skills from './sections/Skills.tsx'

export default function App() {
  useMagneticButtons()

  return (
    <>
      <Preloader />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-slate-900 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Fixed full-viewport 3D paint bucket, continuous pouring stream & scroll-driven liquid surface */}
      <PaintCanvas />

      <SmoothScroll />
      <ScrollProgress />
      <Navbar />

      <main id="main" className="relative">
        <Hero />
        <About />
        <Experience />
        <TechMarquee />
        <Skills />
        <Projects />
        <Contact />
      </main>

      <Footer />
      <ScrollToTop />
      <FloatingControls />
    </>
  )
}
