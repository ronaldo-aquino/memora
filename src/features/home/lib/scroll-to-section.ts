export function scrollToSection(id: string, { reducedMotion }: { reducedMotion: boolean }) {
  const section = document.getElementById(id)
  if (!section) return false
  section.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  window.history.replaceState(window.history.state, '', `#${id}`)
  return true
}
