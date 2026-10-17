import { z } from 'zod'

export const signInSchema = z.object({
  email: z.string().trim().min(1, 'validation.emailRequired').pipe(z.email('validation.email')),
  password: z.string().min(1, 'validation.passwordLoginRequired'),
})

export type SignInValues = z.infer<typeof signInSchema>
