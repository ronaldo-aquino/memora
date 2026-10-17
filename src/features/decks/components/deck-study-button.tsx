import { Play } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { deckRoute, practiceDeckRoute, studyDeckRoute } from '@/config/routes'
import { cn } from '@/lib/utils'
import type { Deck } from '../api/decks-repository'
import { getStudyAction } from '../lib/deck-list'

type DeckStudyButtonProps = {
  deck: Deck
  label: string
  withIcon?: boolean
}

export function DeckStudyButton({ deck, label, withIcon = true }: DeckStudyButtonProps) {
  const action = getStudyAction(deck)

  return (
    <Button
      asChild
      variant={action === 'study' ? 'default' : 'outline'}
      size="sm"
      className={cn('h-9 rounded-lg px-3.5 font-semibold')}
    >
      <Link
        to={
          action === 'addCards'
            ? deckRoute(deck.id)
            : action === 'practice'
              ? practiceDeckRoute(deck.id)
              : studyDeckRoute(deck.id)
        }
      >
        {withIcon && action !== 'addCards' && <Play aria-hidden="true" />}
        {label}
      </Link>
    </Button>
  )
}
