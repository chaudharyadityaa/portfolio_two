import {
  CanvasTexture,
  CatmullRomCurve3,
  LatheGeometry,
  RepeatWrapping,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'

/** Shared geometry for the paint bucket, used by the hero paint scene and the footer. */

export function createBrushedMetalTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#c8ccd4'
    ctx.fillRect(0, 0, 256, 256)
    for (let y = 0; y < 256; y++) {
      const lum = 175 + Math.floor(Math.sin(y * 1.7) * 18 + ((y * 37) % 24))
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`
      ctx.fillRect(0, y, 256, 1)
    }
  }
  const tex = new CanvasTexture(canvas)
  tex.wrapS = RepeatWrapping
  tex.wrapT = RepeatWrapping
  tex.repeat.set(3, 2)
  return tex
}

export function createBucketLatheGeometry(): LatheGeometry {
  // Profile from center bottom up to top rolled rim and down inside wall
  const pts = [
    new Vector2(0.0, -0.58),
    new Vector2(0.41, -0.58),
    new Vector2(0.43, -0.55),
    new Vector2(0.43, -0.52),
    new Vector2(0.455, -0.15),
    new Vector2(0.485, 0.32),
    new Vector2(0.515, 0.56),
    new Vector2(0.545, 0.59),
    new Vector2(0.545, 0.62),
    new Vector2(0.51, 0.635),
    new Vector2(0.475, 0.61),
    new Vector2(0.46, 0.45),
    new Vector2(0.41, -0.48),
    new Vector2(0.0, -0.48),
  ]
  return new LatheGeometry(pts, 48)
}

export function createHandleGeometry(): TubeGeometry {
  const curve = new CatmullRomCurve3([
    new Vector3(-0.52, 0.47, 0),
    new Vector3(-0.58, 0.1, 0.38),
    new Vector3(0.0, -0.22, 0.54),
    new Vector3(0.58, 0.1, 0.38),
    new Vector3(0.52, 0.47, 0),
  ])
  return new TubeGeometry(curve, 36, 0.017, 10, false)
}

export function createPourLipGeometry(): TubeGeometry {
  const curve = new CatmullRomCurve3([
    new Vector3(-0.34, 0.42, 0.05),
    new Vector3(-0.46, 0.56, 0.08),
    new Vector3(-0.53, 0.60, 0.07),
    new Vector3(-0.57, 0.53, 0.05),
  ])
  return new TubeGeometry(curve, 18, 0.055, 12, false)
}