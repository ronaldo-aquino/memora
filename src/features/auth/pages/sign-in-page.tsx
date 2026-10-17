import { AuthLayout } from '../components/auth-layout'
import { SignInForm } from '../components/sign-in-form'
import { useSignInForm } from '../hooks/use-sign-in-form'

export function SignInPage() {
  const signIn = useSignInForm()

  return (
    <AuthLayout>
      <SignInForm {...signIn} />
    </AuthLayout>
  )
}
