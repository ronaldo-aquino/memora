import { Plus } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Card } from '../../api/cards-repository'

type CardListProps = {
  cards: Card[]
  totalCards: number
  selected: number
  isNew: boolean
  draftFront: string
  onSelect: (index: number) => void
  onNew: () => void
}

export function CardList({ cards, totalCards, selected, isNew, draftFront, onSelect, onNew }: CardListProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const hidden = totalCards - cards.length
  const note = !cards.length
    ? t('decks.editor.list.empty')
    : hidden > 0
      ? t('decks.editor.list.showing', { count: cards.length, hidden })
      : t('decks.editor.list.count', { count: cards.length })

  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 overflow-hidden rounded-2xl border bg-card max-[1099px]:order-2"
    >
      <div className="flex items-start justify-between gap-3 border-b p-5">
        <div>
          <h2 id={titleId} className="text-[15.5px] font-semibold">
            {t('decks.editor.list.title')}
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{note}</p>
        </div>
        <Button variant="outline" size="sm" className="h-9 rounded-lg px-3.5 font-semibold" onClick={onNew}>
          <Plus aria-hidden="true" />
          {t('decks.editor.list.new')}
        </Button>
      </div>
      <ul
        aria-label={t('decks.editor.list.label')}
        className="flex max-h-[min(70vh,780px)] flex-col gap-0.5 overflow-y-auto p-2 max-[1099px]:max-h-75"
      >
        {cards.map((card, index) => (
          <li key={card.id}>
            <button
              type="button"
              aria-current={index === selected ? 'true' : undefined}
              onClick={() => onSelect(index)}
              className={cn(
                'flex w-full gap-3 rounded-[10px] px-3.5 py-2.5 text-left hover:bg-muted',
                index === selected && 'bg-accent hover:bg-accent',
              )}
            >
              <span className="w-5 shrink-0 pt-px text-[13px] font-semibold text-muted-foreground">{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14.5px] font-semibold">{card.front}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{card.back}</span>
              </span>
            </button>
          </li>
        ))}
        {isNew && (
          <li className="flex gap-3 rounded-[10px] bg-accent px-3.5 py-2.5">
            <span className="w-5 shrink-0 text-[13px] font-semibold text-muted-foreground">+</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px] font-semibold">
                {draftFront.trim() || t('decks.editor.list.untitled')}
              </span>
              <span className="block truncate text-[13px] text-muted-foreground">{t('decks.editor.list.newRow')}</span>
            </span>
          </li>
        )}
        {!cards.length && !isNew && (
          <li className="p-4 text-sm text-muted-foreground">{t('decks.editor.list.emptyHint')}</li>
        )}
      </ul>
    </section>
  )
}
