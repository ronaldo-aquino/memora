import { AppError, type ErrorKey } from '@/lib/errors/app-error'

type SupabaseErrorLike = {
  name?: string
  code?: string
  status?: number
  message?: string
}

const CODE_MAP: Record<string, ErrorKey> = {
  invalid_credentials: 'errors.invalidCredentials',
  email_not_confirmed: 'errors.emailNotConfirmed',
  over_request_rate_limit: 'errors.rateLimited',
  over_email_send_rate_limit: 'errors.rateLimited',
  user_already_exists: 'errors.emailAlreadyRegistered',
  email_exists: 'errors.emailAlreadyRegistered',
  weak_password: 'errors.weakPassword',
  '42501': 'errors.forbidden',
}

export function mapSupabaseError(error: SupabaseErrorLike): AppError {
  if (error.name === 'AuthRetryableFetchError' || error.message?.includes('Failed to fetch')) {
    return new AppError('errors.network', { cause: error })
  }

  const code = (error.code && CODE_MAP[error.code]) || (error.status === 429 ? 'errors.rateLimited' : undefined)
  return new AppError(code ?? 'errors.unexpected', { cause: error })
}
