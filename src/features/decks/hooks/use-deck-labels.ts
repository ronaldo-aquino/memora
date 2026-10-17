import { useTranslation } from 'react-i18next'
import { useLanguage } from '@/i18n/use-language'
import type { Deck } from '../api/decks-repository'
import { getDeckDueStatus, getLastStudied, getStudyAction } from '../lib/deck-list'

export function useDeckLabels(now: Date) {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return {
    language,
    due: (deck: Deck) => {
      const status = getDeckDueStatus(deck)
      if (status.type === 'due') return t('decks.page.due', { count: status.count })
      return t(status.type === 'upToDate' ? 'decks.page.upToDate' : 'decks.page.emptyBadge')
    },
    lastStudied: (deck: Deck) => {
      const last = getLastStudied(deck.lastStudiedAt, now)
      return 'count' in last
        ? t(`decks.page.last.${last.type}`, { count: last.count })
        : t(`decks.page.last.${last.type}`)
    },
    studyAction: (deck: Deck) => t(`decks.page.actions.${getStudyAction(deck)}`),
  }
}
