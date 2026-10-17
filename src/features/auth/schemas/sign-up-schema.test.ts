import { signUpSchema, type SignUpValues } from './sign-up-schema'

const valid: SignUpValues = {
  fullName: 'Maya Costa',
  email: 'maya@memora.app',
  password: 'segredo123',
  confirmPassword: 'segredo123',
  acceptTerms: true,
}

function errorsFor(input: Partial<SignUpValues>) {
  const result = signUpSchema.safeParse({ ...valid, ...input })
  if (result.success) return {}
  return Object.fromEntries(
    [...result.error.issues].reverse().map((issue) => [issue.path.join('.'), issue.message]),
  ) as Record<string, string>
}

describe('signUpSchema', () => {
  it('accepts valid values and trims name and email', () => {
    const result = signUpSchema.parse({ ...valid, fullName: '  Maya Costa ', email: ' maya@memora.app ' })
    expect(result).toMatchObject({ fullName: 'Maya Costa', email: 'maya@memora.app' })
  })

  it.each([
    [{ fullName: '' }, 'fullName', 'validation.fullNameMin'],
    [{ fullName: ' M ' }, 'fullName', 'validation.fullNameMin'],
    [{ email: '' }, 'email', 'validation.emailRequired'],
    [{ email: 'maya' }, 'email', 'validation.email'],
    [{ password: '', confirmPassword: '' }, 'password', 'validation.passwordRequired'],
    [{ password: 'abc1', confirmPassword: 'abc1' }, 'password', 'validation.passwordMin'],
    [{ password: 'abcdefgh', confirmPassword: 'abcdefgh' }, 'password', 'validation.passwordNumber'],
    [{ confirmPassword: '' }, 'confirmPassword', 'validation.confirmPasswordRequired'],
    [{ confirmPassword: 'outra123' }, 'confirmPassword', 'validation.passwordsMismatch'],
    [{ acceptTerms: false }, 'acceptTerms', 'validation.termsRequired'],
  ])('rejects %o on %s with %s', (input, path, message) => {
    expect(errorsFor(input)[path]).toBe(message)
  })

  it('reports a password mismatch even when another field is invalid', () => {
    expect(errorsFor({ fullName: '', confirmPassword: 'outra123' }).confirmPassword).toBe(
      'validation.passwordsMismatch',
    )
  })
})
