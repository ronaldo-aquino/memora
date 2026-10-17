import { TriangleAlert, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { studyDeckRoute } from '@/config/routes'
import { getInitials } from '@/lib/initials'
import type { DeckSummary } from '../api/dashboard-repository'
import { getAttentionDecks, type AttentionReason } from '../lib/dashboard-metrics'
import { DashboardCard } from './dashboard-card'

export function AttentionCard({ decks, now }: { decks: DeckSummary[]; now: Date }) {
  const { t } = useTranslation()
  const attention = getAttentionDecks(decks, now)

  const reasonText = (reason: AttentionReason) => {
    switch (reason.type) {
      case 'overdue':
        return t('dashboard.attention.overdue', { count: reason.count })
      case 'notStudiedDays':
        return t('dashboard.attention.notStudiedDays', { count: reason.count })
      case 'notStudiedWeeks':
        return t('dashboard.attention.notStudiedWeeks', { count: reason.count })
      case 'lastStudied':
        return t('dashboard.attention.lastStudied', { count: reason.days })
      case 'lowMastery':
        return t('dashboard.attention.lowMastery', { percent: reason.percent })
    }
  }

  return (
    <DashboardCard
      title={t('dashboard.attention.title')}
      subtitle={t('dashboard.attention.subtitle')}
      aside={
        <Badge className="size-6 rounded-full bg-warning-soft p-0 text-[12.5px] font-semibold text-warning">
          {attention.length}
        </Badge>
      }
    >
      {attention.length ? (
        <>
          <ul className="mt-3.5 flex flex-col gap-2.5">
            {attention.map(({ deck, reasons }) => (
              <li key={deck.id} className="flex items-center gap-3 rounded-xl border bg-secondary p-3">
                <span
                  aria-hidden="true"
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg font-heading text-[11px] font-bold tracking-wide text-white"
                  style={{ backgroundColor: deck.color }}
                >
                  {getInitials(deck.title)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{deck.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-warning">
                    <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
                    <span>{reasons.map(reasonText).join(' · ')}</span>
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="h-8 rounded-lg px-3 font-semibold">
                  <Link
                    to={studyDeckRoute(deck.id)}
                    aria-label={t('dashboard.attention.reviewAria', { deck: deck.title })}
                  >
                    {t('dashboard.attention.review')}
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
          <p className="mt-3.5 flex gap-2.5 rounded-xl bg-accent px-3.5 py-3 text-[13.5px] leading-normal text-accent-foreground">
            <Zap className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{t('dashboard.attention.insight', { deck: attention[0].deck.title })}</span>
          </p>
        </>
      ) : (
        <p className="mt-3.5 text-sm text-muted-foreground">{t('dashboard.attention.empty')}</p>
      )}
    </DashboardCard>
  )
}
