import { LANGUAGE_STORAGE_KEY } from './config'

async function loadFreshI18n() {
  vi.resetModules()
  const module = await import('./index')
  await module.i18nReady
  return module.default
}

describe('i18n initial language', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US')
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US', 'en'])
  })

  it('starts in pt-BR even when the browser is in English', async () => {
    const i18n = await loadFreshI18n()

    expect(i18n.resolvedLanguage).toBe('pt-BR')
  })

  it('restores the language previously chosen by the user', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en-US')

    const i18n = await loadFreshI18n()

    expect(i18n.resolvedLanguage).toBe('en-US')
  })
})
