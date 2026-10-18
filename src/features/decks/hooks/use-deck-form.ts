import { useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { safeTrack } from '@/lib/analytics/safe-track'
import { invalidateLearningData } from '@/lib/query/query-keys'
import { toAppError } from '@/lib/errors/app-error'
import { useServices } from '@/services/use-services'
import type { Deck } from '../api/decks-repository'
import { deckSchema, type DeckValues } from '../schemas/deck-schema'

type UseDeckFormOptions = {
  deck?: Deck | null
  onSaved: (deck: Deck) => void
}

export function useDeckForm({ deck, onSaved }: UseDeckFormOptions) {
  const { t } = useTranslation()
  const { decks, analytics } = useServices()
  const queryClient = useQueryClient()
  const form = useForm<DeckValues>({
    resolver: zodResolver(deckSchema),
    defaultValues: { title: deck?.title ?? '', description: deck?.description ?? '' },
  })

  const handleSubmit = form.handleSubmit(async (values) => {
    let saved: Deck
    try {
      saved = deck ? await decks.updateDeck(deck.id, values) : await decks.createDeck(values)
    } catch (error) {
      form.setError('root', { message: toAppError(error).code })
      return
    }
    void invalidateLearningData(queryClient)

    if (deck) {
      safeTrack(() => analytics.capture('deck_updated', {}))
      toast.success(t('decks.edit.saved'))
    } else {
      safeTrack(() => analytics.capture('deck_created', {}))
      toast.success(t('decks.create.created', { title: saved.title }))
    }
    onSaved(saved)
  })

  return { form, handleSubmit, rootError: form.formState.errors.root?.message, isEditing: Boolean(deck) }
}
