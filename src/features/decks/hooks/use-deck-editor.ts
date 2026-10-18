import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useTranslateError } from '@/i18n/use-translate-error'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError } from '@/lib/errors/app-error'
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

export function useDeckEditor(deckId: string) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { decks, cards: cardsRepository, analytics } = useServices()
  const [state, setState] = useState<EditorState>({ status: 'loading', deck: null, cards: [] })
  const [selected, setSelected] = useState(NEW_CARD)
  const [message, setMessage] = useState<{ type: EditorMessage; count?: number } | null>(null)
  const [previewSide, setPreviewSide] = useState<PreviewSide>('front')
  const [deleting, setDeleting] = useState<Card | null>(null)
  const form = useForm<CardValues>({ resolver: zodResolver(cardSchema), defaultValues: EMPTY_CARD })
  const values = useWatch({ control: form.control })

  const fetchAll = useCallback(
    () => Promise.all([decks.getDeck(deckId), cardsRepository.listCards(deckId)]),
    [decks, cardsRepository, deckId],
  )

  const applyLoaded = useCallback((deck: Deck | null, cards: Card[]) => {
    setState(deck ? { status: 'ready', deck, cards } : { status: 'notFound', deck: null, cards: [] })
  }, [])

  const refresh = async () => {
    const [deck, cards] = await fetchAll()
    applyLoaded(deck, cards)
    return { deck, cards }
  }

  const show = (index: number, cards: Card[]) => {
    const card = cards[index]
    setSelected(card ? index : NEW_CARD)
    setPreviewSide('front')
    form.reset(card ? { front: card.front, back: card.back } : EMPTY_CARD)
  }

  useEffect(() => {
    let active = true
    fetchAll()
      .then(([deck, cards]) => {
        if (!active) return
        applyLoaded(deck, cards)
        const first = cards[0]
        setSelected(first ? 0 : NEW_CARD)
        form.reset(first ? { front: first.front, back: first.back } : EMPTY_CARD)
      })
      .catch(() => active && setState({ status: 'error', deck: null, cards: [] }))
    return () => {
      active = false
    }
  }, [fetchAll, applyLoaded, form])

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
    await cardsRepository.duplicateCard(card.id)
    safeTrack(() => analytics.capture('card_duplicated', {}))
    show(selected + 1, (await refresh()).cards)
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
