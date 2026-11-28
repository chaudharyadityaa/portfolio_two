import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import {
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  Object3D,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three'
import {
  createBrushedMetalTexture,
  createBucketLatheGeometry,
  createHandleGeometry,
  createPourLipGeometry,
} from '../lib/bucketGeometry.ts'
import { getContactScroll, getPaintSnapshot, subscribePaint } from '../lib/paintState.ts'

/**
 * Shared wave surface height formula (normalized 0..1 from bottom to top).
 * Mirrors the GLSL surfaceY() function so the 3D pouring stream and splash droplets
 * lock onto the exact crest of the rising liquid wave.
 */
function sampleWaveSurfaceY(
  xNorm: number,
  fill: number,
  time: number,
  velocity: number,
  streamX: number,
): number {
  const ampMask = 1 - MathUtils.smoothstep(fill, 0.82, 0.98)
  const w1 = Math.sin(xNorm * 4.8 + time * 1.15) * 0.022
  const w2 = Math.sin(xNorm * 10.4 - time * 1.65 + 1.2) * 0.012
  const w3 = Math.sin(xNorm * 21.0 + time * 2.4) * 0.0055
  const slosh = velocity * 0.02 * Math.sin(xNorm * Math.PI - Math.PI * 0.5)
  const distStream = Math.abs(xNorm - streamX)
  const ripple =
    Math.exp(-distStream * 14.0) *
    (Math.sin(distStream * 72.0 - time * 7.5) * 0.01 + Math.cos(time * 4.8) * 0.006)
  // Thick paint piles up into a small mound where the stream lands
  const mound = Math.exp(-distStream * distStream * 900.0) * (0.012 + Math.sin(time * 3.1) * 0.003)
  return fill + (w1 + w2 + w3 + slosh + ripple + mound) * ampMask
}

/** Phones and tablets get a lighter liquid shader (no noise loops) and a lower render resolution. */
const LITE =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768)

const LIQUID_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const LIQUID_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uFill;
  uniform float uVelocity;
  uniform float uStreamX;
  uniform float uAspect;
  uniform vec2 uPointer;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  float surfaceY(float x) {
    float ampMask = 1.0 - smoothstep(0.82, 0.98, uFill);
    float w1 = sin(x * 4.8 + uTime * 1.15) * 0.022;
    float w2 = sin(x * 10.4 - uTime * 1.65 + 1.2) * 0.012;
    float w3 = sin(x * 21.0 + uTime * 2.4) * 0.0055;
    #ifdef LITE
    float org = 0.0;
    #else
    float org = (fbm(vec2(x * 3.4 + uTime * 0.14, uFill * 2.2)) - 0.5) * 0.016;
    #endif
    float slosh = uVelocity * 0.02 * sin(x * 3.14159 - 1.57079);
    float distStream = abs(x - uStreamX);
    float ripple = exp(-distStream * 14.0) * (
      sin(distStream * 72.0 - uTime * 7.5) * 0.01 +
      cos(uTime * 4.8) * 0.006
    );
    float mound = exp(-distStream * distStream * 900.0) * (0.012 + sin(uTime * 3.1) * 0.003);
    return uFill + (w1 + w2 + w3 + org + slosh + ripple + mound) * ampMask;
  }

  float liquidHeight(vec2 uv, float surfY) {
    vec2 p = vec2(uv.x * uAspect, uv.y);
    float depth = max(0.0, surfY - uv.y);
    #ifdef LITE
    float swirl = 0.5 + 0.5 * sin(p.x * 3.0 + p.y * 5.0 + uTime * 0.4);
    float swirl2 = 0.5 + 0.5 * sin(p.x * 7.0 - p.y * 4.0 - uTime * 0.5);
    #else
    float swirl = fbm(p * 3.2 + vec2(uTime * 0.09, -uTime * 0.12));
    float swirl2 = fbm(p * 6.5 - vec2(uTime * 0.16, uTime * 0.08));
    #endif

    // Concentric viscous ripples spreading from the pouring stream impact point
    vec2 impact = vec2(uStreamX * uAspect, surfY);
    float dImpact = length(p - impact);
    float impactRing = exp(-dImpact * 4.5) * sin(dImpact * 48.0 - uTime * 7.2) * 0.14;

    // Gentle crest ridge near the liquid boundary
    float meniscus = exp(-depth * 24.0) * 0.25;

    // Subtle interactive pointer ripple
    vec2 pointerPos = vec2(uPointer.x * uAspect, uPointer.y);
    float dPointer = length(p - pointerPos);
    float pointerWave = exp(-dPointer * 7.0) * sin(dPointer * 36.0 - uTime * 4.5) * 0.04;

    return swirl * 0.45 + swirl2 * 0.22 + impactRing + meniscus + pointerWave;
  }

  void main() {
    float surf = surfaceY(vUv.x);
    float depth = surf - vUv.y;

    // Anti-aliased organic edge
    float edgeSoftness = 0.0022;
    float alpha = smoothstep(-edgeSoftness, edgeSoftness, depth);
    if (alpha <= 0.001) discard;

    // Surface normal from heightfield gradient
    vec2 eps = vec2(0.003, 0.003);
    float hC = liquidHeight(vUv, surf);
    float hX = liquidHeight(vUv + vec2(eps.x, 0.0), surfaceY(vUv.x + eps.x));
    float hY = liquidHeight(vUv + vec2(0.0, eps.y), surf);
    vec3 normal = normalize(vec3((hC - hX) * 2.8, (hC - hY) * 2.8, 1.0));

    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    #ifdef LITE
    float swirlGloss = 0.5;
    #else
    float swirlGloss = fbm(vec2(vUv.x * uAspect * 1.6 + uTime * 0.05, vUv.y * 2.4 - uTime * 0.04));
    #endif

    // Key studio light (top-right, matching the paint bucket light)
    vec3 light1 = normalize(vec3(0.55, 0.72, 0.85));
    vec3 half1 = normalize(light1 + viewDir);
    float spec1 = pow(max(dot(normal, half1), 0.0), 86.0);

    // Soft cool rim studio light (top-left)
    vec3 light2 = normalize(vec3(-0.68, 0.42, 0.58));
    vec3 half2 = normalize(light2 + viewDir);
    float spec2 = pow(max(dot(normal, half2), 0.0), 42.0);

    // Broad liquid sheen band
    float broadSheen = pow(max(dot(normal, normalize(vec3(0.1, 0.55, 0.8))), 0.0), 10.0);

    // Fresnel edge gloss
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);

    // Meniscus wet lip highlight right along the moving edge
    float lipMask = exp(-max(0.0, depth) * 110.0) * (1.0 - smoothstep(0.86, 1.01, uFill));

    // Deep obsidian black base (stays rich #050507 so white text on dark cards pops)
    vec3 base = vec3(0.018, 0.019, 0.024);
    vec3 col = base;
    col += vec3(0.045, 0.048, 0.058) * broadSheen;
    col += vec3(0.42, 0.44, 0.49) * spec1 * 0.42;
    col += vec3(0.26, 0.29, 0.35) * spec2 * 0.22;
    col += vec3(0.18, 0.19, 0.23) * fresnel * 0.28;
    col += vec3(0.32, 0.34, 0.39) * lipMask * 0.55;

    // Soft glossy reflection band just under the moving edge, so the paint reads as thick liquid
    float depthBand = exp(-max(0.0, depth) * 26.0) * (1.0 - smoothstep(0.86, 1.01, uFill));
    col += vec3(0.12, 0.13, 0.16) * depthBand * (0.55 + 0.45 * swirlGloss);
    // Faint studio window reflection drifting across the surface
    col += vec3(0.05, 0.055, 0.065) * smoothstep(0.62, 0.9, swirlGloss) * (1.0 - smoothstep(0.86, 1.01, uFill));

    // Slight attenuation of speculars as we reach deep full coverage so contact section feels deep & calm
    float calmMask = mix(1.0, 0.55, smoothstep(0.88, 1.04, uFill));
    col = mix(base, col, calmMask);

    gl_FragColor = vec4(col, alpha);
  }
`

const STREAM_VERT = /* glsl */ `
  uniform vec3 uStart;
  uniform vec3 uControl;
  uniform vec3 uEnd;
  uniform float uTime;
  uniform float uTopRadius;
  uniform float uBottomRadius;
  uniform float uThin;
  uniform float uWobble;

  varying vec3 vNormalView;
  varying vec2 vUv;

  vec3 bezierPoint(float t) {
    float u = 1.0 - t;
    return u * u * uStart + 2.0 * u * t * uControl + t * t * uEnd;
  }

  vec3 bezierTangent(float t) {
    return normalize(2.0 * (1.0 - t) * (uControl - uStart) + 2.0 * t * (uEnd - uControl));
  }

  void main() {
    // CylinderGeometry spans y in [-0.5, 0.5]; map top (+0.5) -> t=0 (spout) and bottom (-0.5) -> t=1 (pool)
    float t = 0.5 - position.y;
    vUv = vec2(uv.x, t);

    vec3 center = bezierPoint(t);
    // Heavy, slow lateral sway so the stream looks like thick viscous liquid, not a rigid pole
    center.x += sin(t * 8.0 - uTime * 2.1) * 0.016 * (1.0 + uWobble * 3.0) * sin(t * 3.14159) * (0.4 + t);
    center.z += cos(t * 6.0 - uTime * 1.7) * 0.01 * sin(t * 3.14159);
    vec3 tangent = bezierTangent(t);
    vec3 ref = abs(tangent.z) < 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
    vec3 right = normalize(cross(ref, tangent));
    vec3 forward = normalize(cross(tangent, right));

    // Realistic viscous gravity taper + subtle organic flow pulse along the stream
    float gravityNeck = mix(uTopRadius, uBottomRadius, pow(t, 0.45));
    float impactFlare = smoothstep(0.84, 1.0, t) * 0.034;
    float viscousPulse = sin(t * 11.0 - uTime * 6.5) * 0.0085 * smoothstep(0.05, 0.95, t);
    float radius = max(0.015, gravityNeck + impactFlare + viscousPulse) * uThin;

    vec3 radial = right * position.x + forward * position.z;
    // Cylinder unit radius is 1 in XZ
    vec3 worldPos = center + radial * radius;
    vec3 worldNorm = normalize(radial);

    vNormalView = normalize(normalMatrix * worldNorm);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
  }
`

const STREAM_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalView;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = vec3(0.0, 0.0, 1.0);

    // Subtle flowing surface ripple along the vertical paint stream
    float flowRipple = sin(vUv.y * 28.0 - uTime * 11.0 + vUv.x * 6.28318) * 0.08;
    N = normalize(N + vec3(flowRipple * 0.5, flowRipple, 0.0));

    vec3 L1 = normalize(vec3(0.6, 0.7, 0.9));
    vec3 L2 = normalize(vec3(-0.7, 0.3, 0.5));
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    float spec1 = pow(max(dot(N, H1), 0.0), 72.0);
    float spec2 = pow(max(dot(N, H2), 0.0), 32.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    vec3 col = vec3(0.016, 0.017, 0.022);
    col += vec3(0.75, 0.78, 0.85) * spec1 * 0.72;
    col += vec3(0.35, 0.38, 0.44) * spec2 * 0.32;
    col += vec3(0.22, 0.24, 0.28) * fresnel * 0.35;

    gl_FragColor = vec4(col, 1.0);
  }
`

const DROPLET_COUNT = 7
const FOOTER_SLOT_ID = 'footer-bucket-slot'
const IDLE_SPIN = 0.3
const DRAG_SENSITIVITY = 0.012

function SceneContent({ animate }: { animate: boolean }) {
  const { viewport, invalidate, camera } = useThree()

  const liquidMeshRef = useRef<Mesh>(null)
  const bucketGroupRef = useRef<Group>(null)
  const handleRef = useRef<Group>(null)
  const splashRef = useRef<InstancedMesh>(null)
  const spoutRef = useRef<Mesh>(null)
  const poolRef = useRef<Mesh>(null)
  const streamMeshRef = useRef<Mesh>(null)

  const smoothFill = useRef(getPaintSnapshot().fill)
  const smoothVelocity = useRef(0)
  const smoothPointer = useRef(new Vector2(0.5, 0.5))
  // Pointer position in viewport NDC (-1..1), tracked on window so it ignores page scroll
  const pointerNdc = useRef(new Vector2(0, 0))
  const smoothNdc = useRef(new Vector2(0, 0))
  // 1 right after the bucket is clicked, decaying back to 0
  const burst = useRef(0)
  const nearBucket = useRef(false)
  // Landed bucket: spin angle (radians), spin speed, drag state and how far it has fallen (0..1)
  const spinAngle = useRef(-0.38)
  const spinVelocity = useRef(IDLE_SPIN)
  const dragging = useRef(false)
  const lastDragX = useRef(0)
  const lastDragTime = useRef(0)
  const fallT = useRef(0)
  const projScratch = useMemo(() => new Vector3(), [])

  const metalTexture = useMemo(() => createBrushedMetalTexture(), [])
  const bucketGeo = useMemo(() => createBucketLatheGeometry(), [])
  const handleGeo = useMemo(() => createHandleGeometry(), [])
  const pourLipGeo = useMemo(() => createPourLipGeometry(), [])
  const streamGeo = useMemo(() => new CylinderGeometry(1, 1, 1, 24, 48, false), [])

  const liquidMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: LIQUID_VERT,
        fragmentShader: (LITE ? '#define LITE\n' : '') + LIQUID_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uFill: { value: 0.055 },
          uVelocity: { value: 0 },
          uStreamX: { value: 0.85 },
          uAspect: { value: 1.77 },
          uPointer: { value: new Vector2(0.5, 0.5) },
        },
      }),
    [],
  )

  const streamMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: STREAM_VERT,
        fragmentShader: STREAM_FRAG,
        side: DoubleSide,
        uniforms: {
          uStart: { value: new Vector3(2, 2, 0) },
          uControl: { value: new Vector3(1.8, 1, 0) },
          uEnd: { value: new Vector3(1.75, -2, 0) },
          uTime: { value: 0 },
          uTopRadius: { value: 0.068 },
          uBottomRadius: { value: 0.036 },
          uThin: { value: 1 },
          uWobble: { value: 0 },
        },
      }),
    [],
  )

  useEffect(() => {
    return () => {
      metalTexture.dispose()
      bucketGeo.dispose()
      handleGeo.dispose()
      pourLipGeo.dispose()
      streamGeo.dispose()
      liquidMaterial.dispose()
      streamMaterial.dispose()
    }
  }, [
    metalTexture,
    bucketGeo,
    handleGeo,
    pourLipGeo,
    streamGeo,
    liquidMaterial,
    streamMaterial,
  ])

  // Mouse interaction: the bucket leans towards the cursor, and clicking it makes it glug.
  useEffect(() => {
    if (!animate) return

    const isNearBucket = (event: PointerEvent) => {
      const bucket = bucketGroupRef.current
      if (!bucket || !bucket.visible) return false
      projScratch.copy(bucket.position).project(camera)
      const nx = (event.clientX / window.innerWidth) * 2 - 1
      const ny = -((event.clientY / window.innerHeight) * 2 - 1)
      const aspect = window.innerWidth / window.innerHeight
      const reach = 0.14 * bucket.scale.x + 0.14
      return Math.hypot((nx - projScratch.x) * aspect, ny - projScratch.y) < reach
    }

    const onMove = (event: PointerEvent) => {
      if (dragging.current) {
        const now = performance.now()
        const delta = (event.clientX - lastDragX.current) * DRAG_SENSITIVITY
        spinAngle.current += delta
        const dtSec = Math.max(0.008, (now - lastDragTime.current) / 1000)
        spinVelocity.current = MathUtils.clamp(delta / dtSec, -14, 14)
        lastDragX.current = event.clientX
        lastDragTime.current = now
        return
      }
      pointerNdc.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      )
      const near = isNearBucket(event)
      if (near !== nearBucket.current) {
        nearBucket.current = near
        document.body.style.cursor = near ? (fallT.current > 0.98 ? 'grab' : 'pointer') : ''
      }
    }

    const onDown = (event: PointerEvent) => {
      if (!isNearBucket(event)) return
      if (fallT.current > 0.98) {
        // Landed in the footer: grab it to spin (mouse only, so touch scrolling still works)
        if (event.pointerType !== 'mouse') return
        dragging.current = true
        lastDragX.current = event.clientX
        lastDragTime.current = performance.now()
        document.body.style.cursor = 'grabbing'
        document.body.style.userSelect = 'none'
      } else {
        burst.current = 1
      }
    }

    const onUp = () => {
      if (!dragging.current) return
      dragging.current = false
      document.body.style.userSelect = ''
      document.body.style.cursor = nearBucket.current ? 'grab' : ''
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
  }, [animate, camera, projScratch])

  // With reduced motion the canvas only renders on demand, so redraw whenever the paint state changes.
  useEffect(() => {
    if (animate) return
    return subscribePaint(() => invalidate())
  }, [animate, invalidate])

  const dropletScratch = useMemo(
    () => ({
      dummy: new Object3D(),
      spoutWorld: new Vector3(),
    }),
    [],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const elapsed = animate ? state.clock.elapsedTime : 0.4
    const snapshot = getPaintSnapshot()

    smoothFill.current = MathUtils.damp(smoothFill.current, snapshot.fill, 8, dt)
    smoothVelocity.current = MathUtils.damp(smoothVelocity.current, snapshot.velocity, 7, dt)

    const targetPx = MathUtils.clamp(pointerNdc.current.x * 0.5 + 0.5, 0, 1)
    const targetPy = MathUtils.clamp(pointerNdc.current.y * 0.5 + 0.5, 0, 1)
    smoothNdc.current.x = MathUtils.damp(smoothNdc.current.x, pointerNdc.current.x, 4, dt)
    smoothNdc.current.y = MathUtils.damp(smoothNdc.current.y, pointerNdc.current.y, 4, dt)
    burst.current = Math.max(0, burst.current - dt * 0.9)
    const kick = Math.sin(Math.min(1, burst.current) * Math.PI * 0.5)
    smoothPointer.current.x = MathUtils.damp(smoothPointer.current.x, targetPx, 6, dt)
    smoothPointer.current.y = MathUtils.damp(smoothPointer.current.y, targetPy, 6, dt)

    const w = viewport.width
    const h = viewport.height
    const isMobile = state.size.width < 768
    const isTablet = state.size.width >= 768 && state.size.width < 1024

    const bucketScale = isMobile ? 0.45 : isTablet ? 0.7 : 0.88
    const marginX = isMobile ? 0.42 : isTablet ? 0.85 : 1.12
    const marginY = isMobile ? 0.54 : isTablet ? 0.84 : 0.98

    // Once the page is (almost) fully black the bucket has done its job: it slides out of
    // view towards the top-right corner and the stream thins to nothing.
    const leave = MathUtils.smoothstep(smoothFill.current, 0.9, 1.04)
    const bucketGone = leave >= 0.999

    // After leaving, the bucket falls back down the page as the person keeps scrolling and
    // lands upright in the footer slot at the very end.
    const vh = state.size.height
    const unitsPerPx = h / vh
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const fallStart = getContactScroll()
    const fallEnd = Math.max(fallStart + 1, maxScroll - window.innerHeight * 0.22)
    const t = bucketGone ? MathUtils.clamp((scrollY - fallStart) / (fallEnd - fallStart), 0, 1) : 0
    fallT.current = t
    const e = t * t * (3 - 2 * t) * 0.35 + t * t * 0.65 // gravity-like ease: slow start, fast finish

    const bucket = bucketGroupRef.current
    if (bucket) {
      bucket.visible = !bucketGone || t > 0.001
      const swayZ = animate ? Math.sin(elapsed * 1.1) * 0.032 : 0
      const swayY = animate ? Math.cos(elapsed * 0.85) * 0.03 : 0
      const scrollTilt = MathUtils.clamp(snapshot.progress, 0, 1) * 0.14
      const px = animate ? smoothNdc.current.x : 0
      const py = animate ? smoothNdc.current.y : 0

      // Where the pouring bucket ends up after sliding out (also where the fall begins)
      const exitX = w * 0.5 - marginX + 2.4 * bucketScale + px * 0.06
      const exitY = h * 0.5 - marginY + swayY + 2.2 * bucketScale + py * 0.05
      const exitRotX = 0.24 - py * 0.1 - kick * 0.06
      const exitRotY = -0.38 + px * 0.2
      const exitRotZ = 0.62 + scrollTilt + swayZ + px * 0.08 + kick * 0.2

      // Landing spot: standing on the floor of the footer slot, at the right of the content
      const landScale = bucketScale * 1.6
      let landX = exitX
      let landY = exitY
      let hovering = false
      const slot = document.getElementById(FOOTER_SLOT_ID)
      if (slot) {
        const rect = slot.getBoundingClientRect()
        const floorPx = rect.bottom - 56
        const centerPx = floorPx - (0.58 * landScale) / unitsPerPx
        const rightPx = state.size.width / 2 + Math.min(1152, state.size.width - 40) / 2
        const xPx = isMobile ? state.size.width / 2 : rightPx - (0.75 * landScale) / unitsPerPx
        landX = (xPx - state.size.width / 2) * unitsPerPx
        landY = (0.5 - centerPx / vh) * h
        hovering = nearBucket.current
      }

      // Idle spin, drag, or hover-to-roll once it has landed
      if (t > 0.98 && !dragging.current) {
        let target = IDLE_SPIN
        if (hovering) {
          projScratch.set(landX, landY, 0.25).project(camera)
          target = MathUtils.clamp((pointerNdc.current.x - projScratch.x) * 40, -4, 4)
        }
        spinVelocity.current = MathUtils.damp(spinVelocity.current, target, hovering ? 3 : 1.4, dt)
        spinAngle.current += spinVelocity.current * dt
      } else if (t <= 0.98 && !dragging.current) {
        spinVelocity.current = IDLE_SPIN
      }
      const spinY = MathUtils.lerp(exitRotY, spinAngle.current, e)

      if (t > 0) {
        bucket.position.set(
          MathUtils.lerp(exitX, landX, e),
          MathUtils.lerp(exitY, landY, e),
          MathUtils.lerp(0.25, 0.4, e),
        )
        bucket.scale.setScalar(MathUtils.lerp(bucketScale, landScale, e))
        bucket.rotation.set(
          MathUtils.lerp(exitRotX, 0, e),
          spinY,
          MathUtils.lerp(exitRotZ, 0, e),
        )
      } else {
        bucket.position.set(
          w * 0.5 - marginX + leave * 2.4 * bucketScale + px * 0.06,
          h * 0.5 - marginY + swayY + leave * 2.2 * bucketScale + py * 0.05,
          0.25,
        )
        bucket.scale.setScalar(bucketScale)
        bucket.rotation.set(exitRotX, exitRotY, exitRotZ)
      }
      bucket.updateMatrixWorld(true)

      // The paint pool inside drains away as the bucket empties on its way down
      if (poolRef.current) poolRef.current.scale.setScalar(Math.max(0.0001, 1 - MathUtils.smoothstep(t, 0.05, 0.6)))
    }

    if (handleRef.current && animate) {
      handleRef.current.rotation.x = Math.sin(elapsed * 1.35) * 0.06
    }

    // Read exact world-space position of the bucket's pouring spout
    const spout = spoutRef.current
    const startVec = streamMaterial.uniforms.uStart.value as Vector3
    if (spout) {
      spout.getWorldPosition(dropletScratch.spoutWorld)
      startVec.copy(dropletScratch.spoutWorld)
    } else {
      startVec.set(w * 0.5 - marginX - 0.35, h * 0.5 - marginY + 0.1, 0.25)
    }

    // Impact X lands smoothly just left of the bucket lip
    const impactWorldX = startVec.x - 0.62 * bucketScale
    const streamXNorm = MathUtils.clamp(impactWorldX / w + 0.5, 0.05, 0.95)

    // Exact wave height at impact X
    const waveNormY = sampleWaveSurfaceY(
      streamXNorm,
      smoothFill.current,
      elapsed,
      smoothVelocity.current,
      streamXNorm,
    )
    const impactWorldY = Math.min(startVec.y - 0.06, (waveNormY - 0.5) * h)

    // Update Bezier pouring stream endpoints
    const ctrlVec = streamMaterial.uniforms.uControl.value as Vector3
    const endVec = streamMaterial.uniforms.uEnd.value as Vector3
    ctrlVec.set(
      MathUtils.lerp(startVec.x, impactWorldX, 0.92),
      MathUtils.lerp(startVec.y, impactWorldY, 0.06),
      startVec.z * 0.5,
    )
    endVec.set(impactWorldX, impactWorldY - 0.04, 0.02)

    streamMaterial.uniforms.uTime.value = elapsed
    streamMaterial.uniforms.uThin.value =
      Math.max(0.0001, 1 - MathUtils.smoothstep(leave, 0, 0.7)) * (1 + kick * 0.7)
    streamMaterial.uniforms.uWobble.value = Math.min(1, Math.abs(smoothVelocity.current))
    if (streamMeshRef.current) streamMeshRef.current.visible = leave < 0.7
    streamMaterial.uniforms.uTopRadius.value = 0.078 * bucketScale
    streamMaterial.uniforms.uBottomRadius.value = 0.044 * bucketScale

    // Update liquid plane uniforms
    liquidMaterial.uniforms.uTime.value = elapsed
    liquidMaterial.uniforms.uFill.value = smoothFill.current
    liquidMaterial.uniforms.uVelocity.value = smoothVelocity.current
    liquidMaterial.uniforms.uStreamX.value = streamXNorm
    liquidMaterial.uniforms.uAspect.value = w / Math.max(0.01, h)
    liquidMaterial.uniforms.uPointer.value.copy(smoothPointer.current)

    // Update small glossy splash droplets right at the impact point
    const splash = splashRef.current
    if (splash) {
      const showSplashes = leave < 0.5 && impactWorldY < startVec.y - 0.25
      splash.visible = showSplashes
      if (showSplashes) {
        const { dummy } = dropletScratch
        for (let i = 0; i < DROPLET_COUNT; i++) {
          const cycle = (elapsed * (1.25 + (i % 3) * 0.22) + i * 0.37) % 1
          const angle = (i / DROPLET_COUNT) * Math.PI * 2 + 0.4
          const dirX = Math.cos(angle)
          const spread = (0.14 + (i % 2) * 0.09) * bucketScale * (1 + kick * 1.2)
          const arcHeight = (0.18 + (i % 3) * 0.07) * bucketScale * (1 + kick * 1.5)
          const px = impactWorldX + dirX * spread * cycle
          const py = impactWorldY + 4 * arcHeight * cycle * (1 - cycle)
          const size = Math.sin(cycle * Math.PI) * (0.022 + (i % 2) * 0.009) * bucketScale * (1 + kick * 0.8)

          dummy.position.set(px, py, 0.05)
          dummy.scale.set(size, size * 1.2, size)
          dummy.updateMatrix()
          splash.setMatrixAt(i, dummy.matrix)
        }
        splash.instanceMatrix.needsUpdate = true
      }
    }
  })

  return (
    <>
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[4, 5, 5]}
          scale={[6, 6, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          position={[-5, 2, 4]}
          scale={[5, 4, 1]}
          color="#dce4f2"
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          position={[0, -4, 3]}
          scale={5}
          color="#eef2f8"
        />
      </Environment>

      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 6]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-5, 2, 4]} intensity={1.1} color="#dde3ee" />

      {/* Full-viewport GLSL liquid paint layer */}
      <mesh
        ref={liquidMeshRef}
        position={[0, 0, 0]}
        renderOrder={1}
        material={liquidMaterial}
      >
        <planeGeometry args={[viewport.width * 1.02, viewport.height * 1.02]} />
      </mesh>

      {/* Continuous glossy black pouring stream connecting bucket to liquid surface */}
      <mesh
        ref={streamMeshRef}
        geometry={streamGeo}
        material={streamMaterial}
        renderOrder={2}
        frustumCulled={false}
      />

      {/* Subtle glossy impact droplets */}
      <instancedMesh
        ref={splashRef}
        args={[undefined, undefined, DROPLET_COUNT]}
        renderOrder={3}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 14, 14]} />
        <meshPhysicalMaterial
          color="#050508"
          roughness={0.05}
          metalness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </instancedMesh>

      {/* Tilted 3D Metallic Paint Bucket in top-right */}
      <group ref={bucketGroupRef} renderOrder={4}>
        {/* Brushed steel body */}
        <mesh geometry={bucketGeo} castShadow>
          <meshPhysicalMaterial
            color="#d8dce4"
            metalness={0.9}
            roughness={0.28}
            roughnessMap={metalTexture}
            bumpMap={metalTexture}
            bumpScale={0.008}
            clearcoat={0.35}
            clearcoatRoughness={0.22}
          />
        </mesh>

        {/* Structural horizontal ribs */}
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.478, 0.014, 12, 48]} />
          <meshStandardMaterial color="#b4bac6" metalness={0.92} roughness={0.26} />
        </mesh>
        <mesh position={[0, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.456, 0.014, 12, 48]} />
          <meshStandardMaterial color="#b4bac6" metalness={0.92} roughness={0.26} />
        </mesh>

        {/* Glossy black paint interior pool tilted near pouring lip */}
        <mesh ref={poolRef} position={[-0.08, 0.36, 0.02]} rotation={[-Math.PI / 2, 0, -0.22]}>
          <circleGeometry args={[0.44, 40]} />
          <meshPhysicalMaterial
            color="#040406"
            roughness={0.04}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.04}
          />
        </mesh>

        {/* Thick paint coating on the pouring lip */}
        <mesh geometry={pourLipGeo}>
          <meshPhysicalMaterial
            color="#040406"
            roughness={0.05}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.05}
          />
        </mesh>

        {/* Invisible anchor right at the tip of the pouring lip */}
        <mesh ref={spoutRef} position={[-0.55, 0.56, 0.06]} visible={false}>
          <boxGeometry args={[0.01, 0.01, 0.01]} />
        </mesh>

        {/* Wire bail handle & dark grip */}
        <group ref={handleRef}>
          <mesh geometry={handleGeo}>
            <meshStandardMaterial color="#9ea5b3" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.22, 0.54]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.042, 0.042, 0.34, 16]} />
            <meshStandardMaterial color="#1a1c22" roughness={0.65} metalness={0.15} />
          </mesh>
        </group>
      </group>
    </>
  )
}

interface PaintSceneProps {
  animate: boolean
  onContextError: () => void
}

export default function PaintScene({ animate, onContextError }: PaintSceneProps) {
  return (
    <Canvas
      dpr={LITE ? 1 : [1, 1.75]}
      resize={{ debounce: { scroll: 50, resize: 300 } }}
      camera={{ position: [0, 0, 10], fov: 40, near: 0.1, far: 50 }}
      frameloop={animate ? 'always' : 'demand'}
      eventSource={typeof document !== 'undefined' ? document.body : undefined}
      eventPrefix="client"
      gl={{
        antialias: !LITE,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement
        const handleLost = (e: Event) => {
          e.preventDefault()
          onContextError()
        }
        canvas.addEventListener('webglcontextlost', handleLost, { once: true })
      }}
    >
      <SceneContent animate={animate} />
    </Canvas>
  )
}