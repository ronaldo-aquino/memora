import { DECK_DESCRIPTION_MAX_LENGTH, DECK_TITLE_MAX_LENGTH, deckSchema } from './deck-schema'

function firstError(input: unknown) {
  const result = deckSchema.safeParse(input)
  return result.success ? null : result.error.issues[0]
}

describe('deckSchema', () => {
  it('accepts a title with an optional description, trimming both', () => {
    expect(deckSchema.parse({ title: '  Portuguese ', description: ' Travel ' })).toEqual({
      title: 'Portuguese',
      description: 'Travel',
    })
    expect(deckSchema.parse({ title: 'Portuguese', description: '' })).toEqual({ title: 'Portuguese', description: '' })
  })

  it('requires a title', () => {
    expect(firstError({ title: '   ', description: '' })).toMatchObject({
      path: ['title'],
      message: 'validation.deckTitleRequired',
    })
  })

  it('limits the title and the description length', () => {
    expect(firstError({ title: 'a'.repeat(DECK_TITLE_MAX_LENGTH + 1), description: '' })).toMatchObject({
      path: ['title'],
      message: 'validation.maxLength',
    })
    expect(firstError({ title: 'ok', description: 'a'.repeat(DECK_DESCRIPTION_MAX_LENGTH + 1) })).toMatchObject({
      path: ['description'],
      message: 'validation.maxLength',
    })
  })
})
