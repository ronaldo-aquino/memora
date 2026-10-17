import { renderWithProviders, screen } from '@/test/render'
import { DeckFilters } from './deck-filters'

const COUNTS = { all: 7, due: 6, attention: 4, mastered: 1, notStarted: 0 }

describe('DeckFilters', () => {
  it('marks the active filter', () => {
    renderWithProviders(<DeckFilters filter="due" counts={COUNTS} onChange={() => {}} />)

    expect(screen.getByRole('button', { name: 'Pendentes hoje 6' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Todos 7' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps the active filter readable in dark mode, overriding the outline dark background', () => {
    renderWithProviders(<DeckFilters filter="all" counts={COUNTS} onChange={() => {}} />)

    expect(screen.getByRole('button', { name: 'Todos 7' }).className).toMatch(/(^|\s)dark:bg-foreground(\s|$)/)
  })
})
