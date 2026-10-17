import { renderHook } from '@testing-library/react'
import { isTranslatableErrorKey, useTranslateError } from './use-translate-error'

describe('isTranslatableErrorKey', () => {
  it('accepts validation and error keys', () => {
    expect(isTranslatableErrorKey('validation.email')).toBe(true)
    expect(isTranslatableErrorKey('errors.network')).toBe(true)
  })

  it('rejects anything else', () => {
    expect(isTranslatableErrorKey('Invalid email')).toBe(false)
    expect(isTranslatableErrorKey(undefined)).toBe(false)
  })
})

describe('useTranslateError', () => {
  it('translates keys with params', () => {
    const { result } = renderHook(() => useTranslateError())
    expect(result.current('validation.passwordMin', { min: 8 })).toBe('A senha deve ter pelo menos 8 caracteres')
  })

  it('never leaks raw messages to the user', () => {
    const { result } = renderHook(() => useTranslateError())
    expect(result.current('duplicate key value violates unique constraint')).toBe('Algo deu errado. Tente novamente')
  })
})
