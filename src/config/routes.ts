export const ROUTES = {
  root: '/',
  signUp: '/signup',
  login: '/login',
  forgotPassword: '/forgot-password',
  welcome: '/welcome',
  dashboard: '/dashboard',
  decks: '/decks',
  deckEditor: '/decks/:deckId',
  study: '/study',
  studyDeck: '/study/:deckId',
  settings: '/settings',
  terms: '/terms',
  privacy: '/privacy',
} as const

export const deckRoute = (deckId: string) => `${ROUTES.decks}/${deckId}`
export const studyDeckRoute = (deckId: string) => `${ROUTES.study}/${deckId}`
export const practiceDeckRoute = (deckId: string) => `${studyDeckRoute(deckId)}?mode=practice`
