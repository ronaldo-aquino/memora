import type ptBR from '@/i18n/locales/pt-BR/common.json'

export type ErrorKey = `errors.${keyof typeof ptBR.errors}`

export class AppError extends Error {
  readonly code: ErrorKey

  constructor(code: ErrorKey, options?: ErrorOptions) {
    super(code, options)
    this.name = 'AppError'
    this.code = code
  }
}

export function toAppError(error: unknown): AppError {
  return error instanceof AppError ? error : new AppError('errors.unexpected', { cause: error })
}
