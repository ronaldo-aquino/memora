import type { ErrorKey } from '@/lib/errors/app-error'

export type AnalyticsEvents = {
  sign_in_succeeded: Record<string, never>
  sign_in_failed: { reason: ErrorKey }
  sign_up_succeeded: { needs_email_confirmation: boolean }
  sign_up_failed: { reason: ErrorKey }
  confirmation_email_resent: Record<string, never>
  deck_created: Record<string, never>
  deck_updated: Record<string, never>
  deck_deleted: Record<string, never>
  deck_restored: Record<string, never>
  card_created: Record<string, never>
  card_updated: Record<string, never>
  card_duplicated: Record<string, never>
  card_deleted: Record<string, never>
  cards_imported: { count: number; skipped: number; source: 'paste' | 'file' }
  study_session_started: { mode: 'review' | 'practice'; cards: number }
  study_session_completed: { mode: 'review' | 'practice'; reviewed: number; accuracy: number; duration_seconds: number }
  study_session_ended_early: { mode: 'review' | 'practice'; reviewed: number }
  profile_updated: Record<string, never>
  preferences_updated: { field: string }
}

export type AnalyticsEvent = keyof AnalyticsEvents

export type ErrorSource = 'route'

export type ErrorContext = { source: ErrorSource }

export type Analytics = {
  capture<E extends AnalyticsEvent>(event: E, properties: AnalyticsEvents[E]): void
  identify(userId: string): void
  reset(): void
  captureException(error: unknown, context: ErrorContext): void
}
