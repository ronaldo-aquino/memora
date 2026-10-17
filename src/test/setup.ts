import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import i18n from '@/i18n'

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
})

beforeEach(async () => {
  localStorage.clear()
  await i18n.changeLanguage('pt-BR')
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

Element.prototype.hasPointerCapture ??= () => false
Element.prototype.releasePointerCapture ??= () => {}
Element.prototype.scrollIntoView ??= () => {}
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
