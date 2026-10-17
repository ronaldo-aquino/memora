import { DEFAULT_THEME, applyTheme, isTheme, parseStoredTheme, resolveTheme } from './theme'

describe('isTheme', () => {
  it('validates theme values', () => {
    expect(isTheme('dark')).toBe(true)
    expect(isTheme('blue')).toBe(false)
    expect(isTheme(null)).toBe(false)
  })
})

describe('parseStoredTheme', () => {
  it('returns the stored theme when valid', () => {
    expect(parseStoredTheme('light')).toBe('light')
  })

  it('falls back to the default theme', () => {
    expect(parseStoredTheme(null)).toBe(DEFAULT_THEME)
    expect(parseStoredTheme('invalid')).toBe(DEFAULT_THEME)
  })
})

describe('resolveTheme', () => {
  it('keeps explicit themes', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('resolves system using the OS preference', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })
})

describe('applyTheme', () => {
  it('sets the theme class and color scheme on the root element', () => {
    const root = document.createElement('html')
    root.classList.add('light')

    applyTheme(root, 'dark')

    expect(root.classList.contains('dark')).toBe(true)
    expect(root.classList.contains('light')).toBe(false)
    expect(root.style.colorScheme).toBe('dark')
  })
})
