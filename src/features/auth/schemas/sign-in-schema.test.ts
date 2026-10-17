import { signInSchema } from './sign-in-schema'

function firstError(input: unknown) {
  const result = signInSchema.safeParse(input)
  return result.success ? null : result.error.issues[0]
}

describe('signInSchema', () => {
  it('accepts valid credentials and trims the email', () => {
    expect(signInSchema.parse({ email: '  ana@memora.app ', password: 'x' })).toEqual({
      email: 'ana@memora.app',
      password: 'x',
    })
  })

  it('does not enforce the sign up password rules on existing accounts', () => {
    expect(signInSchema.safeParse({ email: 'ana@memora.app', password: 'abc' }).success).toBe(true)
  })

  it.each([
    [{ email: '', password: 'x' }, ['email'], 'validation.emailRequired'],
    [{ email: 'ana', password: 'x' }, ['email'], 'validation.email'],
    [{ email: 'ana@memora.app', password: '' }, ['password'], 'validation.passwordLoginRequired'],
  ])('rejects %o', (input, path, message) => {
    expect(firstError(input)).toMatchObject({ path, message })
  })
})
