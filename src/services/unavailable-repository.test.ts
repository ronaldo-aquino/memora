import { createUnavailableRepository } from './unavailable-repository'

type Example = {
  load(): Promise<string>
  save(value: string): Promise<void>
}

describe('createUnavailableRepository', () => {
  it('rejects every call with a translated backend error', async () => {
    const repository = createUnavailableRepository<Example>()

    await expect(repository.load()).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
    await expect(repository.save('x')).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
  })
})
