export const PASSWORD_STRENGTH_LEVELS = ['none', 'weak', 'fair', 'good', 'strong'] as const
export type PasswordStrength = 0 | 1 | 2 | 3 | 4

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return 0

  const score = [
    password.length >= 8,
    /\d/.test(password),
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /[^A-Za-z0-9]/.test(password) || password.length >= 14,
  ].filter(Boolean).length

  return Math.max(1, score) as PasswordStrength
}
