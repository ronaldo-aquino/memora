import { act, renderHook, waitFor } from '@testing-library/react'
import { createFakeServices } from '@/test/fake-services'
import { createWrapper } from '@/test/render'
import { usePreferences } from './use-preferences'

describe('PreferencesProvider / usePreferences', () => {
  it('loads the preferences and shares updates', async () => {
    const services = createFakeServices()
    const { result } = renderHook(() => usePreferences(), { wrapper: createWrapper({ services }) })

    await waitFor(() => expect(result.current.status).toBe('ready'))
    await act(() => result.current.update({ newCardsPerDay: 5 }))

    await waitFor(() => expect(result.current.preferences.newCardsPerDay).toBe(5))
    expect(services.preferences.updatePreferences).toHaveBeenCalledWith({ newCardsPerDay: 5 })
  })

  it('keeps working with the defaults when the backend is not available', async () => {
    const services = createFakeServices()
    services.preferences.getPreferences.mockRejectedValue(new Error('offline'))
    const { result } = renderHook(() => usePreferences(), { wrapper: createWrapper({ services }) })

    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.preferences.dailyGoal).toBe(80)
  })
})
