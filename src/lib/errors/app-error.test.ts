import { AppError, toAppError } from './app-error'

describe('toAppError', () => {
  it('keeps an AppError as is', () => {
    const error = new AppError('errors.network')
    expect(toAppError(error)).toBe(error)
  })

  it('wraps unknown errors as unexpected, keeping the cause', () => {
    const cause = new Error('boom')
    const error = toAppError(cause)

    expect(error.code).toBe('errors.unexpected')
    expect(error.cause).toBe(cause)
  })
})
