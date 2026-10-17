import i18n from '@/i18n'

describe('pt-BR plurals', () => {
  it('uses the plural form for zero', () => {
    expect(i18n.t('decks.import.summary.cards', { count: 0 })).toBe('cards')
    expect(i18n.t('decks.page.summary.cards', { count: 0, value: '0' })).toBe('0 cards')
    expect(i18n.t('decks.page.summary.decks', { count: 0, value: '0' })).toBe('0 baralhos')
    expect(i18n.t('decks.editor.meta.cards', { count: 0, value: '0' })).toBe('0 cards')
  })
})
