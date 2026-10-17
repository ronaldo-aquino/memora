import { safeTrack } from './safe-track'

describe('safeTrack', () => {
  it('runs the tracking callback', () => {
    const track = vi.fn()
    safeTrack(track)
    expect(track).toHaveBeenCalled()
  })

  it('swallows errors thrown by analytics', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() =>
      safeTrack(() => {
        throw new Error('blocked')
      }),
    ).not.toThrow()
  })
})
