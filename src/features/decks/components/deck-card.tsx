import { Clock } from 'lucide-react'
import { useId } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Progress } from '@/components/ui/progress'
import { deckRoute } from '@/config/routes'
import { formatNumber } from '@/lib/format'
import type { Deck } from '../api/decks-repository'
import type { useDeckLabels } from '../hooks/use-deck-labels'
import { DeckActionsMenu } from './deck-actions-menu'
import { DeckDueBadge } from './deck-due-badge'
import { DeckStudyButton } from './deck-study-button'
import { DeckSwatch } from './deck-swatch'

type DeckCardProps = {
  deck: Deck
  labels: ReturnType<typeof useDeckLabels>
  onEdit: (deck: Deck) => void
  onDelete: (deck: Deck) => void
}

export function DeckCard({ deck, labels, onEdit, onDelete }: DeckCardProps) {
  const { t } = useTranslation()
  const titleId = useId()

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-2xl border bg-card p-4 text-card-foreground transition-shadow hover:shadow-lg min-[700px]:gap-3.5 min-[700px]:p-5"
    >
      <div className="flex items-start gap-3">
        <DeckSwatch title={deck.title} color={deck.color} />
        <h2 id={titleId} className="min-w-0 flex-1 pt-2 text-base leading-snug font-semibold">
          <Link to={deckRoute(deck.id)} className="hover:text-primary">
            {deck.title}
          </Link>
        </h2>
        <DeckActionsMenu deck={deck} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <p className="line-clamp-2 min-h-10 text-[13.5px] text-muted-foreground">{deck.description}</p>
      <div className="flex items-center gap-2.5 text-[13.5px]">
        <span>
          <Trans
            i18nKey="decks.page.cards"
            count={deck.cardCount}
            values={{ value: formatNumber(deck.cardCount, labels.language) }}
            components={{ strong: <strong className="font-semibold" /> }}
          />
        </span>
        <DeckDueBadge deck={deck} label={labels.due(deck)} />
      </div>
      <div>
        <div className="mb-1.5 flex justify-between text-[12.5px] text-muted-foreground">
          <span>{t('decks.page.mastery')}</span>
          <strong className="text-foreground">{deck.mastery}%</strong>
        </div>
        <Progress
          aria-label={t('decks.page.masteryAria', { deck: deck.title })}
          value={deck.mastery}
          className="h-1.5"
        />
      </div>
      <div className="mt-1 flex items-center justify-between gap-3 border-t pt-3.5">
        <span className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <Clock className="size-4" aria-hidden="true" />
          {labels.lastStudied(deck)}
        </span>
        <DeckStudyButton deck={deck} label={labels.studyAction(deck)} />
      </div>
    </article>
  )
}
