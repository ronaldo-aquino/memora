import { AppError } from '@/lib/errors/app-error'

export function createUnavailableRepository<T extends object>(): T {
  return new Proxy({} as T, {
    get: (_target, property) =>
      property === 'then' ? undefined : () => Promise.reject(new AppError('errors.backendUnavailable')),
  })
}
