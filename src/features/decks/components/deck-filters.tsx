import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DECK_FILTERS, type DeckFilter } from '../lib/deck-list'

type DeckFiltersProps = {
  filter: DeckFilter
  counts: Record<DeckFilter, number>
  onChange: (filter: DeckFilter) => void
}

export function DeckFilters({ filter, counts, onChange }: DeckFiltersProps) {
  const { t } = useTranslation()

  return (
    <div
      role="group"
      aria-label={t('decks.page.filtersLabel')}
      className="-mx-4 mb-4.5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-0.5 pb-1 min-[700px]:mx-0 min-[700px]:px-0"
    >
      {DECK_FILTERS.map((option) => {
        const active = option === filter
        return (
          <Button
            key={option}
            type="button"
            variant="outline"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={cn(
              'h-9 shrink-0 gap-1.5 rounded-full px-3.5 text-[13.5px] font-semibold',
              active &&
                'border-foreground bg-foreground text-background hover:bg-foreground/90 hover:text-background dark:border-foreground dark:bg-foreground dark:hover:bg-foreground/90',
            )}
          >
            {t(`decks.page.filters.${option}`)} <span className="text-xs opacity-70">{counts[option]}</span>
          </Button>
        )
      })}
    </div>
  )
}
