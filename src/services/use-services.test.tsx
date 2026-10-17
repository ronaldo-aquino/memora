import { renderHook } from '@testing-library/react'
import { createFakeServices } from '@/test/fake-services'
import { createWrapper } from '@/test/render'
import { useServices } from './use-services'

describe('useServices', () => {
  it('returns the injected services', () => {
    const services = createFakeServices()
    const { result } = renderHook(() => useServices(), { wrapper: createWrapper({ services }) })

    expect(result.current).toBe(services)
  })

  it('throws when used outside AppProviders', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useServices())).toThrow(/AppProviders/)
  })
})
