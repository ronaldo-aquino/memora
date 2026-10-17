import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Progress } from '@/components/ui/progress'
import { deckRoute, ROUTES } from '@/config/routes'
import type { DeckSummary } from '../api/dashboard-repository'
import { getRecentDecks } from '../lib/dashboard-metrics'
import { DashboardCard } from './dashboard-card'

const PROGRESS_LIMIT = 6

export function DeckProgressCard({ decks }: { decks: DeckSummary[] }) {
  const { t } = useTranslation()

  return (
    <DashboardCard
      title={t('dashboard.progress.title')}
      subtitle={t('dashboard.progress.subtitle')}
      aside={
        <Link to={ROUTES.decks} className="text-[13.5px] font-semibold text-primary hover:underline">
          {t('dashboard.progress.all')}
        </Link>
      }
    >
      <ul className="mt-1">
        {getRecentDecks(decks, PROGRESS_LIMIT).map((deck) => (
          <li
            key={deck.id}
            className="grid grid-cols-[minmax(0,1fr)_minmax(80px,140px)_44px] items-center gap-3.5 border-t py-2.75 first:border-t-0"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className="size-2 shrink-0 rounded-[3px]"
                style={{ backgroundColor: deck.color }}
                aria-hidden="true"
              />
              <Link to={deckRoute(deck.id)} className="truncate text-sm font-semibold hover:text-primary">
                {deck.title}
              </Link>
            </span>
            <Progress
              aria-label={t('dashboard.progress.aria', { deck: deck.title })}
              value={deck.mastery}
              className="h-1.5"
            />
            <span className="text-right text-[13px] font-semibold">{deck.mastery}%</span>
          </li>
        ))}
      </ul>
    </DashboardCard>
  )
}
