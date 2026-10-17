import { z } from 'zod'

export const FULL_NAME_MIN_LENGTH = 2
export const PASSWORD_MIN_LENGTH = 8

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(FULL_NAME_MIN_LENGTH, 'validation.fullNameMin'),
    email: z.string().trim().min(1, 'validation.emailRequired').pipe(z.email('validation.email')),
    password: z
      .string()
      .min(1, 'validation.passwordRequired')
      .min(PASSWORD_MIN_LENGTH, 'validation.passwordMin')
      .regex(/\d/, 'validation.passwordNumber'),
    confirmPassword: z.string().min(1, 'validation.confirmPasswordRequired'),
    acceptTerms: z.boolean().refine(Boolean, 'validation.termsRequired'),
  })
  .refine((values) => !values.confirmPassword || values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordsMismatch',
    when: (payload) => typeof payload.value === 'object',
  })

export type SignUpValues = z.infer<typeof signUpSchema>
