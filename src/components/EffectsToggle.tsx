import { Sparkles } from 'lucide-react'
import { useFixedPointSubmerged } from '../hooks/usePaintSubmerged.ts'
import { setEffects, useEffectsEnabled } from '../lib/effects.ts'

export default function EffectsToggle() {
  const enabled = useEffectsEnabled()
  const submerged = useFixedPointSubmerged(-40)

  return (
    <button
      type="button"
      aria-pressed={enabled}
      data-submerged={submerged ? 'true' : 'false'}
      onClick={() => setEffects(!enabled)}
      className="floating-surface magnetic-btn hidden h-10 items-center gap-2 rounded-full px-4 font-mono text-xs md:inline-flex"
    >
      <Sparkles
        size={14}
        aria-hidden="true"
        className={enabled ? 'opacity-100' : 'opacity-45'}
      />
      <span>3D paint: {enabled ? 'on' : 'off'}</span>
    </button>
  )
}
