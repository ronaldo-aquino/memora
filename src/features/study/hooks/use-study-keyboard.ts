import { useEffect, useRef } from 'react'
import { RATINGS, type Rating } from '@/lib/scheduling/scheduler'

type StudyKeyboardHandlers = {
  enabled: boolean
  revealed: boolean
  paused: boolean
  onReveal: () => void
  onRate: (rating: Rating) => void
  onTogglePause: () => void
  onExit: () => void
}

const RATING_KEYS: Record<string, Rating> = Object.fromEntries(
  RATINGS.map((rating, index) => [String(index + 1), rating]),
)

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}

export function useStudyKeyboard(handlers: StudyKeyboardHandlers) {
  const latest = useRef(handlers)

  useEffect(() => {
    latest.current = handlers
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { enabled, revealed, paused, onReveal, onRate, onTogglePause, onExit } = latest.current
      if (!enabled || isTyping(event.target) || document.querySelector('[role="alertdialog"]')) return
      const key = event.key
      const confirmKey = key === ' ' || key === 'Enter'
      if (confirmKey && event.target instanceof HTMLButtonElement) return

      if (key === 'Escape') onExit()
      else if (key.toLowerCase() === 'p') onTogglePause()
      else if (paused) {
        if (confirmKey) onTogglePause()
        else return
      } else if (!revealed) {
        if (confirmKey) onReveal()
        else return
      } else if (RATING_KEYS[key]) onRate(RATING_KEYS[key])
      else if (confirmKey) onRate('good')
      else return
      event.preventDefault()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
