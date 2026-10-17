import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { deckRoute } from '@/config/routes'
import { formatNumber } from '@/lib/format'
import type { Deck } from '../api/decks-repository'
import type { useDeckLabels } from '../hooks/use-deck-labels'
import { DeckActionsMenu } from './deck-actions-menu'
import { DeckDueBadge } from './deck-due-badge'
import { DeckStudyButton } from './deck-study-button'
import { DeckSwatch } from './deck-swatch'

type DeckTableProps = {
  decks: Deck[]
  labels: ReturnType<typeof useDeckLabels>
  onEdit: (deck: Deck) => void
  onDelete: (deck: Deck) => void
}

export function DeckTable({ decks, labels, onEdit, onDelete }: DeckTableProps) {
  const { t } = useTranslation()

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <Table className="table-fixed text-[13.5px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-11 w-[34%] pl-4 text-xs">{t('decks.page.table.deck')}</TableHead>
            <TableHead className="h-11 w-[9%] text-xs">{t('decks.page.table.cards')}</TableHead>
            <TableHead className="h-11 w-[12%] text-xs">{t('decks.page.table.due')}</TableHead>
            <TableHead className="h-11 w-[18%] text-xs">{t('decks.page.table.mastery')}</TableHead>
            <TableHead className="h-11 w-[13%] text-xs max-[1099px]:hidden">
              {t('decks.page.table.lastStudied')}
            </TableHead>
            <TableHead className="h-11 w-[14%] pr-4 text-xs">
              <span className="sr-only">{t('decks.page.table.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {decks.map((deck) => (
            <TableRow key={deck.id} className="hover:bg-transparent">
              <TableCell className="py-3 pl-4">
                <div className="flex items-center gap-3">
                  <DeckSwatch title={deck.title} color={deck.color} className="size-7 rounded-lg text-[11px]" />
                  <Link to={deckRoute(deck.id)} className="truncate font-medium hover:text-primary">
                    {deck.title}
                  </Link>
                </div>
              </TableCell>
              <TableCell className="py-3">{formatNumber(deck.cardCount, labels.language)}</TableCell>
              <TableCell className="py-3">
                <DeckDueBadge deck={deck} label={labels.due(deck)} />
              </TableCell>
              <TableCell className="py-3">
                <div className="flex items-center gap-2.5">
                  <Progress
                    aria-label={t('decks.page.masteryAria', { deck: deck.title })}
                    value={deck.mastery}
                    className="h-1.5"
                  />
                  <span className="w-9 text-right text-[13px] font-semibold">{deck.mastery}%</span>
                </div>
              </TableCell>
              <TableCell className="py-3 text-muted-foreground max-[1099px]:hidden">
                {labels.lastStudied(deck)}
              </TableCell>
              <TableCell className="py-3 pr-4">
                <div className="flex items-center justify-end gap-1.5">
                  <DeckStudyButton deck={deck} label={labels.studyAction(deck)} withIcon={false} />
                  <DeckActionsMenu deck={deck} onEdit={onEdit} onDelete={onDelete} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
