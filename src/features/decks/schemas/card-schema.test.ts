import { CARD_BACK_MAX_LENGTH, CARD_FRONT_MAX_LENGTH, cardSchema } from './card-schema'

function errors(input: { front: string; back: string }) {
  const result = cardSchema.safeParse(input)
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

describe('cardSchema', () => {
  it('accepts both sides, trimmed', () => {
    expect(cardSchema.parse({ front: ' la ventana ', back: ' a janela ' })).toEqual({
      front: 'la ventana',
      back: 'a janela',
    })
  })

  it('requires both sides', () => {
    expect(errors({ front: ' ', back: '' })).toEqual({
      front: 'validation.cardFrontRequired',
      back: 'validation.cardBackRequired',
    })
  })

  it('limits each side', () => {
    expect(
      errors({ front: 'a'.repeat(CARD_FRONT_MAX_LENGTH + 1), back: 'b'.repeat(CARD_BACK_MAX_LENGTH + 1) }),
    ).toEqual({ front: 'validation.maxLength', back: 'validation.maxLength' })
  })
})
