import { PartyPopper } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROUTES, studyDeckRoute } from '@/config/routes'
import { queryKeys } from '@/lib/query/query-keys'
import { useServices } from '@/services/use-services'
import { StudyHeader } from '../components/study-header'
import { StudyMessage } from '../components/study-message'
import { StudySkeleton } from '../components/study-skeleton'

export function StudyLauncherPage() {
  const { t } = useTranslation()
  const { decks } = useServices()
  const navigate = useNavigate()
  const decksQuery = useQuery({ queryKey: queryKeys.deckList(), queryFn: () => decks.listDecks() })

  if (decksQuery.isPending) return <StudySkeleton />
  const next = (decksQuery.data ?? []).filter((deck) => deck.dueCount > 0).sort((a, b) => b.dueCount - a.dueCount)[0]
  if (next) return <Navigate to={studyDeckRoute(next.id)} replace />

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <StudyHeader title={t('study.title')} onExit={() => navigate(ROUTES.dashboard)} />
      <main className="mx-auto flex w-full max-w-180 flex-1 flex-col justify-center px-4 py-8">
        <StudyMessage icon={PartyPopper} title={t('study.caughtUp.title')} description={t('study.caughtUp.noDecks')}>
          <Button
            size="lg"
            className="h-13 w-full rounded-xl text-base font-semibold"
            onClick={() => navigate(ROUTES.dashboard)}
          >
            {t('study.caughtUp.backToDashboard')}
          </Button>
        </StudyMessage>
      </main>
    </div>
  )
}
