import { renderHook } from '@testing-library/react'
import { useMediaQuery } from './use-media-query'

describe('useMediaQuery', () => {
  it('reflects whether the query matches', () => {
    expect(renderHook(() => useMediaQuery('(min-width: 700px)')).result.current).toBe(false)

    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: true,
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    )
    expect(renderHook(() => useMediaQuery('(min-width: 700px)')).result.current).toBe(true)
  })
})
