import { useEffect } from 'react'
import { scrollToTarget } from '../lib/scroll.ts'

const SECTIONS = ['home', 'about', 'experience', 'skills', 'projects', 'contact']

export function useKeyboardShortcuts(toggleHelp: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target as HTMLElement
      const typing =
        target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      if (typing) return

      if (event.key === '?') {
        event.preventDefault()
        toggleHelp()
        return
      }

      const sectionIndex = Number(event.key) - 1
      if (Number.isInteger(sectionIndex) && sectionIndex >= 0 && sectionIndex < SECTIONS.length) {
        const element = document.getElementById(SECTIONS[sectionIndex])
        if (element) {
          event.preventDefault()
          scrollToTarget(element)
        }
        return
      }

    }

    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [toggleHelp])
}