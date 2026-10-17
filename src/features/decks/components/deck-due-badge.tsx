import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Deck } from '../api/decks-repository'
import { getDeckDueStatus } from '../lib/deck-list'

function badgeClass(deck: Deck) {
  const status = getDeckDueStatus(deck)
  if (status.type === 'due') return status.urgent ? 'bg-warning-soft text-warning' : 'bg-accent text-accent-foreground'
  return status.type === 'upToDate' ? 'bg-success-soft text-success' : 'bg-muted text-muted-foreground'
}

export function DeckDueBadge({ deck, label }: { deck: Deck; label: string }) {
  return <Badge className={cn('h-6 rounded-full px-2.5 text-[12.5px] font-semibold', badgeClass(deck))}>{label}</Badge>
}
