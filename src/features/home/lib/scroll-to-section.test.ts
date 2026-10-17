import { scrollToSection } from './scroll-to-section'

describe('scrollToSection', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  function addSection(id: string) {
    const section = document.createElement('section')
    section.id = id
    section.scrollIntoView = vi.fn()
    document.body.append(section)
    return section
  }

  it('scrolls smoothly to the section and updates the address hash', () => {
    const section = addSection('recursos')

    expect(scrollToSection('recursos', { reducedMotion: false })).toBe(true)

    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(window.location.hash).toBe('#recursos')
  })

  it('jumps without animation when the user prefers reduced motion', () => {
    const section = addSection('metodo')

    scrollToSection('metodo', { reducedMotion: true })

    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })
  })

  it('does nothing when the section does not exist', () => {
    expect(scrollToSection('nope', { reducedMotion: false })).toBe(false)
  })
})
