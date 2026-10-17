import type { User } from '@supabase/supabase-js'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import { mapSupabaseError } from '@/lib/supabase/map-supabase-error'
import type { AuthRepository, AuthUser } from './auth-repository'

type Options = {
  emailRedirectTo?: string
}

function toAuthUser(user: User, fallbackEmail = ''): AuthUser {
  const fullName = user.user_metadata?.full_name
  return {
    id: user.id,
    email: user.email ?? fallbackEmail,
    fullName: typeof fullName === 'string' && fullName ? fullName : null,
  }
}

export function createSupabaseAuthRepository(client: AppSupabaseClient, options: Options = {}): AuthRepository {
  return {
    async signInWithPassword({ email, password }) {
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw mapSupabaseError(error)

      return toAuthUser(data.user, email)
    },

    async signUp({ fullName, email, password }) {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName }, emailRedirectTo: options.emailRedirectTo },
      })
      if (error) throw mapSupabaseError(error)

      return { userId: data.user?.id ?? null, needsEmailConfirmation: !data.session }
    },

    async signOut() {
      const { error } = await client.auth.signOut()
      if (error) throw mapSupabaseError(error)
    },

    async getCurrentUser() {
      const { data, error } = await client.auth.getSession()
      if (error) throw mapSupabaseError(error)

      return data.session ? toAuthUser(data.session.user) : null
    },

    onAuthChange(listener) {
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        listener(session ? toAuthUser(session.user) : null)
      })
      return () => data.subscription.unsubscribe()
    },

    async updateProfile({ fullName }) {
      const { data, error } = await client.auth.updateUser({ data: { full_name: fullName } })
      if (error) throw mapSupabaseError(error)

      return toAuthUser(data.user)
    },

    async resendConfirmation(email) {
      const { error } = await client.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: options.emailRedirectTo },
      })
      if (error) throw mapSupabaseError(error)
    },
  }
}
