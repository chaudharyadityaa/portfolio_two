export interface PaintSnapshot {
  progress: number
  fill: number
  velocity: number
  surfaceViewportY: number
}

const SECTION_IDS = ['home', 'about', 'experience', 'skills', 'projects', 'contact'] as const
// Target liquid coverage (0 = bottom of viewport, 1 = top of viewport) when each section takes focus.
const SECTION_FILLS = [0.055, 0.21, 0.36, 0.54, 0.74, 1.08]

interface Anchor {
  scrollY: number
  fill: number
}

const state: PaintSnapshot = {
  progress: 0,
  fill: SECTION_FILLS[0],
  velocity: 0,
  surfaceViewportY: typeof window !== 'undefined' ? window.innerHeight * (1 - SECTION_FILLS[0]) : 800,
}

let anchors: Anchor[] = []
// Scroll position where the page becomes fully black; the bucket starts to fall from here.
let contactScroll = 0
let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0
let lastTime = typeof performance !== 'undefined' ? performance.now() : 0
let rafId = 0
let decayRaf = 0

const subscribers = new Set<(snapshot: PaintSnapshot) => void>()

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function smoothstep(t: number) {
  const c = clamp(t, 0, 1)
  return c * c * (3 - 2 * c)
}

export function measurePaintAnchors() {
  if (typeof window === 'undefined') return
  const vh = window.innerHeight || 800
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh)

  const measured: Anchor[] = []
  let prevScroll = 0

  SECTION_IDS.forEach((id, index) => {
    const el = document.getElementById(id)
    if (!el) return

    let targetScroll: number
    if (index === 0) {
      targetScroll = 0
    } else if (index === SECTION_IDS.length - 1) {
      // The page must already be 100% black by the time the contact section starts to enter the
      // viewport, so its white-on-black text is never shown over a white background.
      const top = el.getBoundingClientRect().top + window.scrollY
      targetScroll = clamp(top - vh * 0.95, prevScroll + 1, maxScroll)
      contactScroll = targetScroll
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY
      targetScroll = clamp(top - vh * 0.38, prevScroll + 1, maxScroll - 1)
    }

    prevScroll = targetScroll
    measured.push({ scrollY: targetScroll, fill: SECTION_FILLS[index] })
  })

  if (measured.length >= 2) {
    const last = measured[measured.length - 1]
    if (last.scrollY < maxScroll) {
      measured.push({ scrollY: maxScroll, fill: 1.08 })
    }
    anchors = measured
  }
}

function sampleFill(scrollY: number, maxScroll: number): number {
  if (anchors.length < 2) {
    const t = maxScroll > 0 ? clamp(scrollY / maxScroll, 0, 1) : 0
    return SECTION_FILLS[0] + (1.06 - SECTION_FILLS[0]) * t
  }

  if (scrollY <= anchors[0].scrollY) return anchors[0].fill

  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i]
    const b = anchors[i + 1]
    if (scrollY <= b.scrollY) {
      const span = Math.max(1, b.scrollY - a.scrollY)
      const localT = smoothstep((scrollY - a.scrollY) / span)
      return a.fill + (b.fill - a.fill) * localT
    }
  }

  return anchors[anchors.length - 1].fill
}

function notify() {
  for (const fn of subscribers) {
    fn(state)
  }
}

function decayVelocity() {
  decayRaf = 0
  state.velocity *= 0.88
  if (Math.abs(state.velocity) > 0.002) {
    decayRaf = requestAnimationFrame(decayVelocity)
  } else {
    state.velocity = 0
  }
}

export function updatePaintState() {
  if (typeof window === 'undefined') return
  const vh = window.innerHeight || 800
  const scrollY = window.scrollY
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh)

  const now = performance.now()
  const dt = Math.max(8, now - lastTime)
  const rawVel = ((scrollY - lastScrollY) / dt) * 16.67
  lastScrollY = scrollY
  lastTime = now

  state.progress = clamp(scrollY / maxScroll, 0, 1)
  state.fill = sampleFill(scrollY, maxScroll)
  state.surfaceViewportY = vh * (1 - state.fill)
  state.velocity = clamp(state.velocity * 0.55 + rawVel * 0.018, -1.5, 1.5)

  notify()

  if (!decayRaf && Math.abs(state.velocity) > 0.002) {
    decayRaf = requestAnimationFrame(decayVelocity)
  }
}

function scheduleUpdate() {
  if (!rafId) {
    rafId = requestAnimationFrame(() => {
      rafId = 0
      updatePaintState()
    })
  }
}

let initialized = false
let resizeObserver: ResizeObserver | null = null

export function initPaintTracking() {
  if (typeof window === 'undefined' || initialized) return
  initialized = true

  measurePaintAnchors()
  updatePaintState()

  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  let lastWidth = window.innerWidth
  let lastHeight = window.innerHeight
  window.addEventListener('resize', () => {
    // Phones fire resize while the browser bar slides in and out during scrolling. That is not a
    // layout change, so skip the expensive re-measure for small height-only changes.
    const widthChanged = window.innerWidth !== lastWidth
    const heightJump = Math.abs(window.innerHeight - lastHeight) > window.innerHeight * 0.2
    lastWidth = window.innerWidth
    lastHeight = window.innerHeight
    if (widthChanged || heightJump) measurePaintAnchors()
    scheduleUpdate()
  })
  window.addEventListener('load', () => {
    measurePaintAnchors()
    updatePaintState()
  })

  resizeObserver = new ResizeObserver(() => {
    measurePaintAnchors()
    scheduleUpdate()
  })
  resizeObserver.observe(document.body)
}

export function getContactScroll(): number {
  return contactScroll
}

export function getPaintSnapshot(): PaintSnapshot {
  return state
}

export function subscribePaint(fn: (snapshot: PaintSnapshot) => void): () => void {
  initPaintTracking()
  subscribers.add(fn)
  fn(state)
  return () => {
    subscribers.delete(fn)
  }
}