import type { RouteObject } from 'react-router'
import { ROUTES } from '@/config/routes'
import { ProtectedRoute, SignInPage, SignUpPage } from '@/features/auth'
import { DashboardPage } from '@/features/dashboard'
import { DeckEditorPage, DecksPage } from '@/features/decks'
import { HomePage } from '@/features/home'
import { SettingsPage } from '@/features/settings'
import { StudyLauncherPage, StudyPage } from '@/features/study'
import { NotFoundPage } from './pages/not-found-page'
import { RouteErrorPage } from './pages/route-error-page'
import { AppShell } from './shell/app-shell'
import { WelcomePage } from './pages/welcome-page'

const routes: RouteObject[] = [
  { path: ROUTES.root, element: <HomePage /> },
  { path: ROUTES.signUp, element: <SignUpPage /> },
  { path: ROUTES.login, element: <SignInPage /> },
  { path: ROUTES.welcome, element: <WelcomePage /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: ROUTES.study, element: <StudyLauncherPage /> },
      { path: ROUTES.studyDeck, element: <StudyPage /> },
      {
        element: <AppShell />,
        children: [
          { path: ROUTES.dashboard, element: <DashboardPage /> },
          { path: ROUTES.decks, element: <DecksPage /> },
          { path: ROUTES.deckEditor, element: <DeckEditorPage /> },
          { path: ROUTES.settings, element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]

export const appRoutes: RouteObject[] = [{ errorElement: <RouteErrorPage />, children: routes }]
