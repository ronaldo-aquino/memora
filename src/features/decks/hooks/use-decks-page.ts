import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useLanguage } from '@/i18n/use-language'
import { safeTrack } from '@/lib/analytics/safe-track'
import { invalidateLearningData, queryKeys } from '@/lib/query/query-keys'
import { useServices } from '@/services/use-services'
import type { Deck } from '../api/decks-repository'
import {
  countByFilter,
  getDecksSummary,
  matchesDeckFilter,
  matchesQuery,
  sortDecks,
  type DeckFilter,
  type DeckSort,
} from '../lib/deck-list'

export type DecksView = 'grid' | 'list'

const VIEW_STORAGE_KEY = 'memora:decks-view'
const DESKTOP_QUERY = '(min-width: 700px)'

function readStoredView(): DecksView {
  try {
    return localStorage.getItem(VIEW_STORAGE_KEY) === 'list' ? 'list' : 'grid'
  } catch {
    return 'grid'
  }
}

type DecksState = { status: 'loading' | 'error'; decks: Deck[] } | { status: 'ready'; decks: Deck[] }

export function useDecksPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { decks: repository, analytics } = useServices()
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [now] = useState(() => new Date())
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<DeckSort>('recent')
  const [filter, setFilter] = useState<DeckFilter>('all')
  const [view, setStoredView] = useState<DecksView>(readStoredView)
  const [editing, setEditing] = useState<Deck | null>(null)
  const [deleting, setDeleting] = useState<Deck | null>(null)

  const queryClient = useQueryClient()
  const decksQuery = useQuery({ queryKey: queryKeys.deckList(), queryFn: () => repository.listDecks() })
  const state: DecksState = decksQuery.data
    ? { status: 'ready', decks: decksQuery.data }
    : { status: decksQuery.isError ? 'error' : 'loading', decks: [] }

  const reload = useCallback(async () => {
    await invalidateLearningData(queryClient)
  }, [queryClient])

  const setView = (next: DecksView) => {
    setStoredView(next)
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {
      return
    }
  }

  const restore = async (deck: Deck) => {
    await repository.restoreDeck(deck)
    safeTrack(() => analytics.capture('deck_restored', {}))
    await reload()
    toast.success(t('decks.delete.restored'))
  }

  const confirmDelete = async (deck: Deck) => {
    setDeleting(null)
    await repository.deleteDeck(deck.id)
    safeTrack(() => analytics.capture('deck_deleted', {}))
    await reload()
    toast(t('decks.delete.deleted', { title: deck.title }), {
      action: { label: t('decks.delete.undo'), onClick: () => void restore(deck) },
    })
  }

  const visibleDecks = sortDecks(
    state.decks.filter((deck) => matchesQuery(deck, query) && matchesDeckFilter(deck, filter, now)),
    sort,
    language,
  )

  return {
    status: state.status,
    now,
    decks: state.decks,
    visibleDecks,
    summary: getDecksSummary(state.decks),
    counts: countByFilter(state.decks, now),
    query,
    setQuery,
    sort,
    setSort,
    filter,
    setFilter,
    resetFilters: () => {
      setQuery('')
      setFilter('all')
    },
    isDesktop,
    view: isDesktop ? view : 'grid',
    setView,
    reload,
    editing,
    setEditing,
    deleting,
    setDeleting,
    confirmDelete,
  }
}
