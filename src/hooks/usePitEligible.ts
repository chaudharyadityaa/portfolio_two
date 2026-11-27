import { useMediaQuery } from './useMediaQuery.ts'
import { supportsWebGL } from '../lib/webgl.ts'

/**
 * The interactive 3D skills pit only runs where it works well: a desktop-class pointer, no
 * reduced-motion preference and WebGL support. Everywhere else the skill cards are shown instead.
 */
export function usePitEligible(): boolean {
  const fine = useMediaQuery('(min-width: 768px) and (hover: hover) and (pointer: fine)')
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  return fine && !reduceMotion && supportsWebGL()
}