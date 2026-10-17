import type { SignInValues } from '../schemas/sign-in-schema'

export type AuthUser = {
  id: string
  email: string
  fullName: string | null
}

export type SignUpInput = {
  fullName: string
  email: string
  password: string
}

export type SignUpResult = {
  userId: string | null
  needsEmailConfirmation: boolean
}

export type ProfileInput = {
  fullName: string
}

export type AuthChangeListener = (user: AuthUser | null) => void

export type AuthRepository = {
  signInWithPassword(credentials: SignInValues): Promise<AuthUser>
  signUp(input: SignUpInput): Promise<SignUpResult>
  signOut(): Promise<void>
  getCurrentUser(): Promise<AuthUser | null>
  onAuthChange(listener: AuthChangeListener): () => void
  resendConfirmation(email: string): Promise<void>
  updateProfile(input: ProfileInput): Promise<AuthUser>
}
