import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import {
  CanvasTexture,
  ExtrudeGeometry,
  MathUtils,
  Shape,
  SRGBColorSpace,
} from 'three'
import type { Group } from 'three'
import type { ThreeEvent } from '@react-three/fiber'

/** Real skills from the portfolio data, shown as glossy 3D tags. */
const LABELS = [
  'Java 21',
  'Spring Boot',
  'Spring Security',
  'Hibernate',
  'REST API Design',
  'JWT Authentication',
  'Microservices',
  'Apache Kafka',
  'Redis',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'SQL',
  'React',
  'TypeScript',
  'JavaScript',
  'Vite',
  'Tailwind CSS',
  'GSAP',
  'Three.js',
  'HTML5',
  'CSS3',
  'Node.js',
  'Docker',
  'AWS',
  'GitHub Actions',
  'JUnit 5',
  'Mockito',
  'Git',
  'Maven',
  'Flyway',
  'Agile / Scrum',
]

const TAG_H = 0.62
const BEVEL = 0.05
const PX_PER_UNIT = 200
const GRAVITY = 7
const FIXED_DT = 1 / 60

interface TagSpec {
  label: string
  w: number
  texture: CanvasTexture
}

interface Body {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  delay: number
  settled: boolean
}

/** Draws the label onto a texture and measures the tag width from the real text width. */
function createTag(label: string): TagSpec {
  const font = '700 52px "Syne Variable", "Figtree Variable", system-ui, sans-serif'
  const measure = document.createElement('canvas').getContext('2d')
  let textWidth = label.length * 30
  if (measure) {
    measure.font = font
    textWidth = measure.measureText(label).width
  }
  const widthPx = Math.ceil(textWidth + 96)
  const heightPx = Math.round(TAG_H * PX_PER_UNIT)

  const canvas = document.createElement('canvas')
  canvas.width = widthPx
  canvas.height = heightPx
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.font = font
    ctx.fillStyle = '#f5f6f8'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, widthPx / 2, heightPx / 2 + 2)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return { label, w: widthPx / PX_PER_UNIT, texture }
}

/** A pill-shaped, bevelled slab, so the tags catch light on their edges. */
function createPillGeometry(width: number): ExtrudeGeometry {
  const w = width - BEVEL * 2
  const h = TAG_H - BEVEL * 2
  const r = h / 2
  const shape = new Shape()
  shape.moveTo(-w / 2 + r, -r)
  shape.lineTo(w / 2 - r, -r)
  shape.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false)
  shape.lineTo(-w / 2 + r, r)
  shape.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false)

  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: BEVEL,
    bevelSegments: 5,
    curveSegments: 28,
  })
  geometry.center()
  return geometry
}

function Tag({ spec, geometry, register }: { spec: TagSpec; geometry: ExtrudeGeometry; register: (group: Group | null) => void }) {
  return (
    <group ref={register}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color="#16161a"
          metalness={0.55}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.3}
        />
      </mesh>
      <mesh position={[0, 0, 0.133]}>
        <planeGeometry args={[spec.w, TAG_H]} />
        <meshBasicMaterial map={spec.texture} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Pit({ tags }: { tags: TagSpec[] }) {
  const { viewport } = useThree()
  const groups = useRef<(Group | null)[]>([])
  const bodies = useRef<Body[]>([])
  const dragging = useRef<number | null>(null)
  const accumulator = useRef(0)
  const elapsed = useRef(0)

  const geometries = useMemo(() => tags.map((tag) => createPillGeometry(tag.w)), [tags])

  useEffect(() => {
    return () => {
      geometries.forEach((geometry) => geometry.dispose())
      tags.forEach((tag) => tag.texture.dispose())
    }
  }, [geometries, tags])

  // Tags rain in from above, in a stable pseudo-random order
  useEffect(() => {
    let seed = 7
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    bodies.current = tags.map((tag, i) => ({
      x: (rand() - 0.5) * 6,
      y: 7 + i * 0.4,
      vx: (rand() - 0.5) * 1.2,
      vy: 0,
      w: tag.w,
      delay: i * 0.09,
      settled: false,
    }))
  }, [tags])

  const step = (dt: number, pointerX: number, pointerY: number) => {
    const list = bodies.current
    const halfW = viewport.width / 2
    const halfH = viewport.height / 2
    const radius = TAG_H / 2

    list.forEach((body, i) => {
      if (elapsed.current < body.delay) return
      if (dragging.current === i) {
        body.vx = (pointerX - body.x) * 16
        body.vy = (pointerY - body.y) * 16
        body.x += body.vx * dt
        body.y += body.vy * dt
      } else {
        body.vy -= GRAVITY * dt
        body.vx *= 0.996
        body.vy *= 0.996
        body.x += body.vx * dt
        body.y += body.vy * dt
      }

      const halfLen = body.w / 2
      if (body.x < -halfW + halfLen) {
        body.x = -halfW + halfLen
        body.vx = Math.abs(body.vx) * 0.3
      } else if (body.x > halfW - halfLen) {
        body.x = halfW - halfLen
        body.vx = -Math.abs(body.vx) * 0.3
      }

      if (body.y < -halfH + radius) {
        body.y = -halfH + radius
        body.vy = Math.abs(body.vy) * 0.2
        body.vx *= 0.97
      }

      if (body.y < halfH - radius) body.settled = true
      if (body.settled && body.y > halfH - radius) {
        body.y = halfH - radius
        body.vy = -Math.abs(body.vy) * 0.2
      }
    })

    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < list.length; i++) {
        const a = list[i]
        if (elapsed.current < a.delay) continue
        const aLen = (a.w - TAG_H) / 2
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j]
          if (elapsed.current < b.delay) continue
          if (Math.abs(a.y - b.y) > TAG_H) continue
          const bLen = (b.w - TAG_H) / 2

          // Closest points between two horizontal capsules
          let ax = MathUtils.clamp(b.x, a.x - aLen, a.x + aLen)
          const bx = MathUtils.clamp(ax, b.x - bLen, b.x + bLen)
          ax = MathUtils.clamp(bx, a.x - aLen, a.x + aLen)

          let nx = bx - ax
          let ny = b.y - a.y
          let dist = Math.hypot(nx, ny)
          const minDist = TAG_H * 0.98
          if (dist >= minDist) continue
          if (dist < 1e-4) {
            nx = 0
            ny = 1
            dist = 1
          }
          nx /= dist
          ny /= dist

          const wa = dragging.current === i ? 0 : 1
          const wb = dragging.current === j ? 0 : 1
          const total = wa + wb
          if (total === 0) continue

          const overlap = minDist - Math.hypot(bx - ax, b.y - a.y)
          a.x -= nx * overlap * (wa / total)
          a.y -= ny * overlap * (wa / total)
          b.x += nx * overlap * (wb / total)
          b.y += ny * overlap * (wb / total)

          const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (relative < 0) {
            const impulse = (-(1 + 0.2) * relative) / total
            a.vx -= nx * impulse * wa
            a.vy -= ny * impulse * wa
            b.vx += nx * impulse * wb
            b.vy += ny * impulse * wb
          }
        }
      }
    }
  }

  useFrame((state, delta) => {
    elapsed.current += Math.min(delta, 0.05)
    accumulator.current += Math.min(delta, 0.05)

    const pointerX = (state.pointer.x * viewport.width) / 2
    const pointerY = (state.pointer.y * viewport.height) / 2
    while (accumulator.current >= FIXED_DT) {
      step(FIXED_DT, pointerX, pointerY)
      accumulator.current -= FIXED_DT
    }

    bodies.current.forEach((body, i) => {
      const group = groups.current[i]
      if (!group) return
      const isDragged = dragging.current === i
      group.visible = elapsed.current >= body.delay
      group.position.set(body.x, body.y, isDragged ? 0.7 : 0)
      const targetZ = MathUtils.clamp(body.vx * -0.045, -0.3, 0.3)
      const targetY = Math.sin(elapsed.current * 0.7 + i) * 0.12 - (body.x / (viewport.width / 2)) * 0.22
      const targetX = MathUtils.clamp(body.vy * 0.03, -0.25, 0.25)
      group.rotation.z = MathUtils.damp(group.rotation.z, targetZ, 6, delta)
      group.rotation.y = MathUtils.damp(group.rotation.y, targetY, 4, delta)
      group.rotation.x = MathUtils.damp(group.rotation.x, targetX, 6, delta)
      group.scale.setScalar(MathUtils.damp(group.scale.x, isDragged ? 1.08 : 1, 10, delta))
    })
  })

  useEffect(() => {
    const release = () => {
      if (dragging.current !== null) {
        dragging.current = null
        document.body.style.cursor = ''
      }
    }
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      document.body.style.cursor = ''
    }
  }, [])

  return (
    <group
      onPointerDown={(event: ThreeEvent<PointerEvent>) => {
        const index = groups.current.findIndex((group) => group !== null && event.object.parent === group)
        if (index < 0) return
        event.stopPropagation()
        dragging.current = index
        document.body.style.cursor = 'grabbing'
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation()
        if (dragging.current === null) document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        if (dragging.current === null) document.body.style.cursor = ''
      }}
    >
      {tags.map((tag, i) => (
        <Tag
          key={tag.label}
          spec={tag}
          geometry={geometries[i]}
          register={(group) => {
            groups.current[i] = group
          }}
        />
      ))}
    </group>
  )
}

export default function SkillPit() {
  const wrapper = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [tags, setTags] = useState<TagSpec[] | null>(null)

  // Only simulate while the section is on screen
  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      threshold: 0.15,
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Wait for the display font so the labels (and tag widths) are measured with the real font
  useEffect(() => {
    let cancelled = false
    const build = () => {
      if (!cancelled) setTags(LABELS.map(createTag))
    }
    if (document.fonts?.load) {
      document.fonts.load('700 52px "Syne Variable"').then(build, build)
    } else {
      build()
    }
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div ref={wrapper} className="relative h-[34rem] w-full" aria-hidden="true">
      {tags && (
        <Canvas
          frameloop={active ? 'always' : 'never'}
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 12], fov: 35 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ touchAction: 'pan-y' }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[4, 6, 8]} intensity={1.6} />
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={4} position={[0, 5, 4]} scale={[10, 2, 1]} />
            <Lightformer form="rect" intensity={2.5} position={[-6, 0, 3]} scale={[2, 6, 1]} />
            <Lightformer form="rect" intensity={2.5} position={[6, 1, 3]} scale={[2, 6, 1]} />
          </Environment>
          <Pit tags={tags} />
        </Canvas>
      )}
      <p className="pointer-events-none absolute right-2 bottom-2 font-mono text-[11px] tracking-[0.2em] text-slate-400 uppercase mix-blend-difference">
        Drag the tags
      </p>
    </div>
  )
}