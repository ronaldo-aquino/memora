import { act, renderHook } from '@testing-library/react'
import { useLanguage } from './use-language'

describe('useLanguage', () => {
  it('exposes the current language and the supported list', () => {
    const { result } = renderHook(() => useLanguage())

    expect(result.current.language).toBe('pt-BR')
    expect(result.current.languages).toEqual(['pt-BR', 'en-US'])
  })

  it('changes the language and updates <html lang>', async () => {
    const { result } = renderHook(() => useLanguage())

    await act(() => result.current.changeLanguage('en-US'))

    expect(result.current.language).toBe('en-US')
    expect(document.documentElement.lang).toBe('en-US')
  })
})
