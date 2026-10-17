export function safeTrack(track: () => void): void {
  try {
    track()
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[analytics]', error)
  }
}
