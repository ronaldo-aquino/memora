import { PartyPopper } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router'
import { PageLoader } from '@/components/page-loader'
import { Button } from '@/components/ui/button'
import { ROUTES, studyDeckRoute } from '@/config/routes'
import { useServices } from '@/services/use-services'
import { StudyHeader } from '../components/study-header'
import { StudyMessage } from '../components/study-message'

type LauncherState = { status: 'loading' } | { status: 'ready'; deckId: string | null }

export function StudyLauncherPage() {
  const { t } = useTranslation()
  const { decks } = useServices()
  const navigate = useNavigate()
  const [state, setState] = useState<LauncherState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    decks
      .listDecks()
      .then((list) => {
        const next = list.filter((deck) => deck.dueCount > 0).sort((a, b) => b.dueCount - a.dueCount)[0]
        if (active) setState({ status: 'ready', deckId: next?.id ?? null })
      })
      .catch(() => active && setState({ status: 'ready', deckId: null }))
    return () => {
      active = false
    }
  }, [decks])

  if (state.status === 'loading') return <PageLoader />
  if (state.deckId) return <Navigate to={studyDeckRoute(state.deckId)} replace />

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
