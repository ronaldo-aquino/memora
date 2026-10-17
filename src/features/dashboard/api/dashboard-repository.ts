export type DeckSummary = {
  id: string
  title: string
  color: string
  cardCount: number
  dueCount: number
  mastery: number
  lastStudiedAt: Date | null
}

export type DailyActivity = {
  date: Date
  cardsReviewed: number
  minutes: number
}

export type ConsistencyDay = {
  date: Date
  cardsReviewed: number
}

export type MasteredPoint = {
  weekStart: Date
  mastered: number
}

export type StudySession = {
  id: string
  deckTitle: string
  startedAt: Date
  cards: number
  accuracy: number
  minutes: number
}

export type DashboardSummary = {
  dailyGoal: number
  reviewedToday: number
  streakDays: number
  longestStreakDays: number
  totalStudyMinutes: number
  weekStudyMinutes: number
  weeklyChangePercent: number
  decks: DeckSummary[]
  weeklyActivity: DailyActivity[]
  consistency: ConsistencyDay[]
  mastered: MasteredPoint[]
  recentSessions: StudySession[]
}

export type DashboardRepository = {
  getSummary(): Promise<DashboardSummary>
}
