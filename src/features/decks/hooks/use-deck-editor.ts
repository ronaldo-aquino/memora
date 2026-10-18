import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useTranslateError } from '@/i18n/use-translate-error'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError } from '@/lib/errors/app-error'
import { invalidateLearningData, queryKeys } from '@/lib/query/query-keys'
import { useServices } from '@/services/use-services'
import type { Card } from '../api/cards-repository'
import type { Deck } from '../api/decks-repository'
import { cardSchema, type CardValues } from '../schemas/card-schema'

export type EditorMessage = 'saved' | 'previousSaved' | 'added' | 'duplicated'
export type PreviewSide = 'front' | 'back'

type EditorState =
  | { status: 'loading' | 'notFound' | 'error'; deck: null; cards: Card[] }
  | { status: 'ready'; deck: Deck; cards: Card[] }

const EMPTY_CARD: CardValues = { front: '', back: '' }
const NEW_CARD = -1

type QueryResult<T> = { data: T | undefined; isError: boolean; isSuccess: boolean }

function toEditorState(deckQuery: QueryResult<Deck | null>, cardsQuery: QueryResult<Card[]>): EditorState {
  if (deckQuery.isError || cardsQuery.isError) return { status: 'error', deck: null, cards: [] }
  if (deckQuery.isSuccess && !deckQuery.data) return { status: 'notFound', deck: null, cards: [] }
  if (deckQuery.data && cardsQuery.data) return { status: 'ready', deck: deckQuery.data, cards: cardsQuery.data }
  return { status: 'loading', deck: null, cards: [] }
}

function toValues(card: Card | undefined): CardValues {
  return card ? { front: card.front, back: card.back } : EMPTY_CARD
}

export function useDeckEditor(deckId: string) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { decks, cards: cardsRepository, analytics } = useServices()
  const queryClient = useQueryClient()
  const deckQuery = useQuery({ queryKey: queryKeys.deck(deckId), queryFn: () => decks.getDeck(deckId) })
  const cardsQuery = useQuery({ queryKey: queryKeys.cards(deckId), queryFn: () => cardsRepository.listCards(deckId) })
  const state = toEditorState(deckQuery, cardsQuery)
  const [chosen, setSelected] = useState<number | null>(null)
  const selected = chosen ?? (state.cards.length ? 0 : NEW_CARD)
  const initialized = useRef(false)
  const [message, setMessage] = useState<{ type: EditorMessage; count?: number } | null>(null)
  const [previewSide, setPreviewSide] = useState<PreviewSide>('front')
  const [deleting, setDeleting] = useState<Card | null>(null)
  const form = useForm<CardValues>({ resolver: zodResolver(cardSchema), defaultValues: toValues(state.cards[0]) })
  const values = useWatch({ control: form.control })

  const refresh = async () => {
    await invalidateLearningData(queryClient, { refetchActive: false })
    const [deck, cards] = await Promise.all([
      queryClient.fetchQuery({ queryKey: queryKeys.deck(deckId), queryFn: () => decks.getDeck(deckId), staleTime: 0 }),
      queryClient.fetchQuery({
        queryKey: queryKeys.cards(deckId),
        queryFn: () => cardsRepository.listCards(deckId),
        staleTime: 0,
      }),
    ])
    return { deck, cards }
  }

  const show = (index: number, cards: Card[]) => {
    const card = cards[index]
    setSelected(card ? index : NEW_CARD)
    setPreviewSide('front')
    form.reset(toValues(card))
  }

  const firstCard = state.status === 'ready' ? state.cards[0] : undefined
  useEffect(() => {
    if (initialized.current || state.status !== 'ready') return
    initialized.current = true
    form.reset(toValues(firstCard))
  }, [state.status, firstCard, form])

  const autosave = async () => {
    const card = state.cards[selected]
    if (!card) return false
    const parsed = cardSchema.safeParse(form.getValues())
    if (!parsed.success || (parsed.data.front === card.front && parsed.data.back === card.back)) return false
    await cardsRepository.updateCard(card.id, parsed.data)
    safeTrack(() => analytics.capture('card_updated', {}))
    return true
  }

  const reportFailure = (error: unknown) => {
    toast.error(translateError(toAppError(error).code))
  }

  const runSafely =
    <Args extends unknown[]>(action: (...args: Args) => Promise<void>) =>
    async (...args: Args) => {
      try {
        await action(...args)
      } catch (error) {
        reportFailure(error)
      }
    }

  const goTo = async (index: number) => {
    const saved = await autosave()
    const cards = saved ? (await refresh()).cards : state.cards
    show(index, cards)
    setMessage(saved ? { type: 'previousSaved' } : null)
  }

  const save = form.handleSubmit(
    runSafely(async (input: CardValues) => {
      const card = state.cards[selected]
      if (card) {
        await cardsRepository.updateCard(card.id, input)
        safeTrack(() => analytics.capture('card_updated', {}))
        await refresh()
        form.reset(input)
        setMessage({ type: 'saved' })
        return
      }
      await cardsRepository.createCard(deckId, input)
      safeTrack(() => analytics.capture('card_created', {}))
      const { deck } = await refresh()
      form.reset(EMPTY_CARD)
      setPreviewSide('front')
      setMessage({ type: 'added', count: deck?.cardCount })
    }),
  )

  const duplicate = async () => {
    const card = state.cards[selected]
    if (!card) return
    await autosave()
    const copy = await cardsRepository.duplicateCard(card.id)
    safeTrack(() => analytics.capture('card_duplicated', {}))
    const { cards } = await refresh()
    show(
      cards.findIndex((item) => item.id === copy.id),
      cards,
    )
    setMessage({ type: 'duplicated' })
  }

  const confirmDelete = async (card: Card) => {
    setDeleting(null)
    await cardsRepository.deleteCard(card.id)
    safeTrack(() => analytics.capture('card_deleted', {}))
    const { cards } = await refresh()
    show(Math.min(selected, cards.length - 1), cards)
    setMessage(null)
    toast(t('decks.editor.cardDeleted'))
  }

  const showImported = async (count: number) => {
    const { cards } = await refresh()
    show(Math.max(0, cards.length - count), cards)
    setMessage(null)
  }

  const safeGoTo = runSafely(goTo)

  const isNew = selected === NEW_CARD

  return {
    ...state,
    form,
    values: { front: values.front ?? '', back: values.back ?? '' },
    selected,
    isNew,
    selectedCard: isNew ? null : state.cards[selected],
    message,
    previewSide,
    setPreviewSide,
    select: (index: number) => void safeGoTo(index),
    previous: () => void safeGoTo(selected - 1),
    next: () => void safeGoTo(selected + 1),
    newCard: () => safeGoTo(NEW_CARD),
    clear: () => form.reset(EMPTY_CARD),
    save,
    duplicate: () => void runSafely(duplicate)(),
    deleting,
    setDeleting,
    confirmDelete: (card: Card) => void runSafely(confirmDelete)(card),
    refresh,
    showImported,
  }
}
