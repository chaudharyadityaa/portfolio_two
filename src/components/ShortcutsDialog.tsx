import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface ShortcutsDialogProps {
  open: boolean
  onClose: () => void
}

const rows: [string, string][] = [
  ['1 – 6', 'Jump to Home, About, Experience, Skills, Projects or Contact'],
  ['T', 'Toggle the 3D liquid paint simulation'],
  ['?', 'Show or hide this list'],
  ['Esc', 'Close this window'],
]

export default function ShortcutsDialog({ open, onClose }: ShortcutsDialogProps) {
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeButton.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        event.preventDefault()
        closeButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-black/65 p-5 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        data-submerged="true"
        onClick={(event) => event.stopPropagation()}
        className="floating-surface w-full max-w-md rounded-3xl p-7"
      >
        <div className="flex items-center justify-between">
          <h2 id="shortcuts-title" className="font-display text-xl font-bold text-mist-100">
            Keyboard shortcuts
          </h2>
          <button
            ref={closeButton}
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full bg-white/8 text-mist-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-6 space-y-3.5">
          {rows.map(([keys, label]) => (
            <div key={keys} className="flex items-start gap-4">
              <dt className="w-16 shrink-0">
                <kbd className="inline-block rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs text-mist-100">
                  {keys}
                </kbd>
              </dt>
              <dd className="text-sm leading-relaxed text-mist-300">{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
