import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useLanguage } from '@/i18n/use-language'
import { safeTrack } from '@/lib/analytics/safe-track'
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
  const [state, setState] = useState<DecksState>({ status: 'loading', decks: [] })
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<DeckSort>('recent')
  const [filter, setFilter] = useState<DeckFilter>('all')
  const [view, setStoredView] = useState<DecksView>(readStoredView)
  const [editing, setEditing] = useState<Deck | null>(null)
  const [deleting, setDeleting] = useState<Deck | null>(null)

  const reload = useCallback(async () => {
    try {
      setState({ status: 'ready', decks: await repository.listDecks() })
    } catch {
      setState({ status: 'error', decks: [] })
    }
  }, [repository])

  useEffect(() => {
    let active = true
    repository
      .listDecks()
      .then((decks) => active && setState({ status: 'ready', decks }))
      .catch(() => active && setState({ status: 'error', decks: [] }))
    return () => {
      active = false
    }
  }, [repository])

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
