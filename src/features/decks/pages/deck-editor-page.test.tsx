import { Route, Routes } from 'react-router'
import { deckRoute, ROUTES, studyDeckRoute } from '@/config/routes'
import { AppError } from '@/lib/errors/app-error'
import { createQueryClient } from '@/lib/query/query-client'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { renderWithProviders, screen, waitFor, within } from '@/test/render'
import { DeckEditorPage } from './deck-editor-page'

function renderEditor(deckId = 'es', services = createFakeServices({ user: FAKE_USER })) {
  const view = renderWithProviders(
    <Routes>
      <Route path={ROUTES.deckEditor} element={<DeckEditorPage />} />
      <Route path={ROUTES.decks} element={<p>decks page</p>} />
    </Routes>,
    { services, route: deckRoute(deckId) },
  )
  return { ...view, services }
}

const front = () => screen.getByLabelText(/Pergunta ou comando/)
const back = () => screen.getByLabelText(/Resposta ou explicação/)
const cardList = () => screen.getByRole('list', { name: 'Cards deste baralho' })

describe('DeckEditorPage — cards', () => {
  it('opens a deck seen before right away, without asking the server again', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    const queryClient = createQueryClient({ retry: false })
    const editor = () => (
      <Routes>
        <Route path={ROUTES.deckEditor} element={<DeckEditorPage />} />
      </Routes>
    )
    const first = renderWithProviders(editor(), { services, route: deckRoute('es'), queryClient })
    expect(screen.getByLabelText('Carregando baralho')).toHaveAttribute('aria-busy', 'true')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Espanhol — Vocabulário essencial' }),
    ).toBeInTheDocument()
    first.unmount()

    renderWithProviders(editor(), { services, route: deckRoute('es'), queryClient })

    expect(screen.getByRole('heading', { level: 1, name: 'Espanhol — Vocabulário essencial' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Carregando baralho')).not.toBeInTheDocument()
    expect(services.decks.getDeck).toHaveBeenCalledTimes(1)
    expect(services.cards.listCards).toHaveBeenCalledTimes(1)
  })

  it('shows the deck header without a category', async () => {
    renderEditor()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Espanhol — Vocabulário essencial' }),
    ).toBeInTheDocument()
    expect(screen.getByText('420 cards · 38 pendentes · 62% dominado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Todos os baralhos' })).toHaveAttribute('href', ROUTES.decks)
    expect(screen.getByRole('link', { name: 'Estudar agora' })).toHaveAttribute('href', studyDeckRoute('es'))
  })

  it('opens the edit details dialog', async () => {
    const { user } = renderEditor()

    await user.click(await screen.findByRole('button', { name: 'Editar detalhes' }))

    expect(await screen.findByRole('dialog', { name: 'Editar baralho' })).toBeInTheDocument()
  })

  it('lists the cards and edits the first one by default', async () => {
    renderEditor()

    expect(await screen.findByRole('tab', { name: 'Cards 420', selected: true })).toBeInTheDocument()
    expect(screen.getByText('Mostrando 10 recentes · mais 410 no baralho')).toBeInTheDocument()
    expect(within(cardList()).getAllByRole('button')).toHaveLength(10)
    expect(screen.getByRole('heading', { name: 'Card 1 de 10' })).toBeInTheDocument()
    expect(front()).toHaveValue('la ventana')
    expect(screen.getByText('10/300')).toBeInTheDocument()
  })

  it('selects a card from the list and saves changes', async () => {
    const { user, services } = renderEditor()
    await user.click(
      within(await screen.findByRole('list', { name: 'Cards deste baralho' })).getByRole('button', {
        name: /la sobremesa/,
      }),
    )

    expect(screen.getByRole('heading', { name: 'Card 3 de 10' })).toBeInTheDocument()
    await user.clear(back())
    await user.type(back(), 'a conversa depois do almoço')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(services.cards.updateCard).toHaveBeenCalledWith('es-3', {
      front: 'la sobremesa',
      back: 'a conversa depois do almoço',
    })
    expect(await screen.findByText('Alterações salvas')).toBeInTheDocument()
    expect(within(cardList()).getByText('a conversa depois do almoço')).toBeInTheDocument()
  })

  it('saves the current card automatically when moving to the next one', async () => {
    const { user, services } = renderEditor()
    await screen.findByRole('heading', { name: 'Card 1 de 10' })

    await user.type(front(), '!')
    await user.click(screen.getByRole('button', { name: 'Próximo card' }))

    expect(services.cards.updateCard).toHaveBeenCalledWith('es-1', expect.objectContaining({ front: 'la ventana!' }))
    expect(screen.getByRole('heading', { name: 'Card 2 de 10' })).toBeInTheDocument()
    expect(await screen.findByText('Card anterior salvo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Card anterior' })).toBeEnabled()
  })

  it('creates new cards, validating both sides', async () => {
    const { user, services } = renderEditor()
    await user.click(await screen.findByRole('button', { name: 'Novo' }))

    expect(screen.getByRole('heading', { name: 'Novo card' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Adicionar card' }))
    expect(await screen.findByText('A frente precisa de uma pergunta ou comando')).toBeInTheDocument()
    expect(screen.getByText('O verso precisa de uma resposta')).toBeInTheDocument()

    await user.type(front(), 'el perro')
    await user.type(back(), 'o cachorro')
    await user.click(screen.getByRole('button', { name: 'Adicionar card' }))

    expect(services.cards.createCard).toHaveBeenCalledWith('es', { front: 'el perro', back: 'o cachorro' })
    expect(await screen.findByText('Card 421 adicionado — escreva o próximo')).toBeInTheDocument()
    expect(front()).toHaveValue('')
    expect(within(cardList()).getByText('el perro')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Cards 421' })).toBeInTheDocument()
  })

  it('duplicates and deletes cards', async () => {
    const { user, services } = renderEditor()
    await screen.findByRole('heading', { name: 'Card 1 de 10' })

    await user.click(screen.getByRole('button', { name: 'Duplicar card' }))
    expect(await screen.findByText('Card duplicado — edite a cópia')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Card 2 de 11' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Excluir card' }))
    const confirm = await screen.findByRole('alertdialog', { name: 'Excluir este card?' })
    expect(confirm).toHaveTextContent('“la ventana” e o histórico de revisões serão removidos deste baralho.')
    await user.click(within(confirm).getByRole('button', { name: 'Excluir card' }))

    expect(services.cards.deleteCard).toHaveBeenCalled()
    expect(await screen.findByText('Card excluído')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('heading', { name: /de 10$/ })).toBeInTheDocument())
  })

  it('previews the card as it appears during study', async () => {
    const { user } = renderEditor()
    await screen.findByRole('heading', { name: 'Card 1 de 10' })

    const preview = screen.getByRole('region', { name: 'Prévia ao vivo' })
    expect(within(preview).getByRole('radio', { name: 'Frente' })).toHaveAttribute('aria-checked', 'true')
    await user.type(front(), ' abierta')
    expect(within(preview).getAllByText('la ventana abierta').length).toBeGreaterThan(0)

    await user.click(within(preview).getByRole('radio', { name: 'Verso' }))
    expect(within(preview).getByRole('radio', { name: 'Verso' })).toHaveAttribute('aria-checked', 'true')
  })

  it('explains when the deck does not exist', async () => {
    renderEditor('nope')

    expect(await screen.findByRole('heading', { name: 'Baralho não encontrado' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar aos baralhos' })).toHaveAttribute('href', ROUTES.decks)
  })
})

describe('DeckEditorPage — bulk import', () => {
  async function openImport() {
    const view = renderEditor()
    await view.user.click(await screen.findByRole('tab', { name: 'Importação em lote' }))
    return view
  }

  it('explains when a card could not be added and keeps what was typed', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    services.cards.createCard.mockRejectedValueOnce(new AppError('errors.network'))
    const { user } = renderEditor('es', services)
    await user.click(await screen.findByRole('button', { name: 'Novo' }))

    await user.type(front(), 'el perro')
    await user.type(back(), 'o cachorro')
    await user.click(screen.getByRole('button', { name: 'Adicionar card' }))

    expect(await screen.findByText('Sem conexão com o servidor. Verifique sua internet')).toBeInTheDocument()
    expect(front()).toHaveValue('el perro')
  })

  it('explains when the import fails and keeps the pasted cards', async () => {
    const { user, services } = await openImport()
    services.cards.importCards.mockRejectedValueOnce(new AppError('errors.forbidden'))

    await user.click(screen.getByLabelText('Cards em texto'))
    await user.paste('la casa;a casa')
    await user.click(screen.getByRole('button', { name: 'Importar 1 card' }))

    expect(await screen.findByText('Você não tem permissão para fazer isso')).toBeInTheDocument()
    expect(screen.getByLabelText('Cards em texto')).toHaveValue('la casa;a casa')
  })

  it('pastes cards, previews them and imports the valid ones', async () => {
    const { user, services } = await openImport()

    await user.click(screen.getByLabelText('Cards em texto'))
    await user.paste('la casa;a casa\nel perro;o cachorro\nsin separador')

    const summary = screen.getByRole('region', { name: 'Resumo da importação' })
    expect(within(summary).getByText('Pronto para importar em')).toBeInTheDocument()
    expect(within(summary).getByRole('button', { name: 'Importar 2 cards' })).toBeEnabled()
    expect(screen.getByText('3 linhas encontradas · 2 prontas · 1 precisa de correção')).toBeInTheDocument()
    expect(screen.getByText('Sem separador')).toBeInTheDocument()

    await user.click(within(summary).getByRole('button', { name: 'Importar 2 cards' }))

    expect(services.cards.importCards).toHaveBeenCalledWith('es', [
      { front: 'la casa', back: 'a casa' },
      { front: 'el perro', back: 'o cachorro' },
    ])
    expect(await screen.findByText('2 cards importados · 1 ignorado')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Cards 422', selected: true })).toBeInTheDocument()
  })

  it('inserts an example, filters issues and maps the columns', async () => {
    const { user } = await openImport()

    await user.click(screen.getByRole('button', { name: 'Inserir exemplo' }))
    expect(screen.getByRole('button', { name: /Importar 11 cards/ })).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Problemas (3)' }))
    expect(within(screen.getByRole('table', { name: 'Prévia da importação' })).getAllByRole('row')).toHaveLength(4)

    await user.click(screen.getByRole('button', { name: 'Inverter frente e verso' }))
    expect(screen.getByText('ex.: “a janela”')).toBeInTheDocument()
  })

  it('warns when front and back use the same column', async () => {
    const { user } = await openImport()
    await user.click(screen.getByLabelText('Cards em texto'))
    await user.paste('a;b')

    await user.click(screen.getByRole('combobox', { name: 'Coluna do verso' }))
    await user.click(await screen.findByRole('option', { name: 'Coluna 1' }))

    expect(
      screen.getByText('A frente e o verso estão na mesma coluna. Escolha outra coluna para um dos lados.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Importar/ })).toBeDisabled()
  })

  it('uploads a file', async () => {
    const { user } = await openImport()
    await user.click(screen.getByRole('tab', { name: 'Enviar arquivo' }))

    expect(screen.getByText('Solte um arquivo aqui ou clique para escolher')).toBeInTheDocument()
    await user.upload(
      screen.getByLabelText('Escolha um arquivo CSV, TSV ou TXT para importar'),
      new File(['Fêmur,Osso da coxa\nPatela,Rótula'], 'anatomia.csv', { type: 'text/csv' }),
    )

    expect(await screen.findByText('anatomia.csv')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Importar 2 cards' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remover arquivo' }))
    expect(screen.getByText('Solte um arquivo aqui ou clique para escolher')).toBeInTheDocument()
  })

  it('rejects files that are too large', async () => {
    const { user } = await openImport()
    await user.click(screen.getByRole('tab', { name: 'Enviar arquivo' }))

    const big = new File(['a'], 'grande.csv', { type: 'text/csv' })
    Object.defineProperty(big, 'size', { value: 6 * 1024 * 1024 })
    await user.upload(screen.getByLabelText('Escolha um arquivo CSV, TSV ou TXT para importar'), big)

    expect(await screen.findByText('O arquivo passa de 5 MB. Divida em arquivos menores.')).toBeInTheDocument()
  })

  it('asks before discarding an import in progress', async () => {
    const { user } = await openImport()
    await user.click(screen.getByLabelText('Cards em texto'))
    await user.paste('la casa;a casa')

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    const confirm = await screen.findByRole('alertdialog', { name: 'Descartar esta importação?' })
    await user.click(within(confirm).getByRole('button', { name: 'Descartar importação' }))

    expect(screen.getByLabelText('Cards em texto')).toHaveValue('')
  })
})
