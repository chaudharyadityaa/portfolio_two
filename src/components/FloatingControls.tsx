import { useCallback, useState } from 'react'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts.ts'
import { useFixedPointSubmerged } from '../hooks/usePaintSubmerged.ts'
import EffectsToggle from './EffectsToggle.tsx'
import ShortcutsDialog from './ShortcutsDialog.tsx'

export default function FloatingControls() {
  const [helpOpen, setHelpOpen] = useState(false)
  const toggleHelp = useCallback(() => setHelpOpen((value) => !value), [])
  const closeHelp = useCallback(() => setHelpOpen(false), [])
  const submerged = useFixedPointSubmerged(-40)

  useKeyboardShortcuts(toggleHelp)

  return (
    <>
      <div className="fixed bottom-5 left-5 z-40 flex items-center gap-2.5">
        <EffectsToggle />
        <button
          type="button"
          aria-label="Keyboard shortcuts"
          data-submerged={submerged ? 'true' : 'false'}
          onClick={toggleHelp}
          className="floating-surface magnetic-btn hidden size-10 items-center justify-center rounded-full font-mono text-sm md:inline-flex"
        >
          ?
        </button>
      </div>
      <ShortcutsDialog open={helpOpen} onClose={closeHelp} />
    </>
  )
}
