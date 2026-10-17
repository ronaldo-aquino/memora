import { AuthLayout } from '../components/auth-layout'
import { CheckEmail } from '../components/check-email'
import { SignUpForm } from '../components/sign-up-form'
import { useSignUpForm } from '../hooks/use-sign-up-form'

export function SignUpPage() {
  const signUp = useSignUpForm()

  return (
    <AuthLayout>
      {signUp.sentTo ? <CheckEmail email={signUp.sentTo} onEditEmail={signUp.editEmail} /> : <SignUpForm {...signUp} />}
    </AuthLayout>
  )
}
