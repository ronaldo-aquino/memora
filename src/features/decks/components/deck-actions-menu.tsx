import { Ellipsis, Pencil, Play, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { deckRoute, studyDeckRoute } from '@/config/routes'
import type { Deck } from '../api/decks-repository'

type DeckActionsMenuProps = {
  deck: Deck
  onEdit: (deck: Deck) => void
  onDelete: (deck: Deck) => void
}

export function DeckActionsMenu({ deck, onEdit, onDelete }: DeckActionsMenuProps) {
  const { t } = useTranslation()

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label={t('decks.page.menu.label', { deck: deck.title })}
        >
          <Ellipsis className="size-5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {deck.cardCount > 0 && (
          <DropdownMenuItem asChild>
            <Link to={studyDeckRoute(deck.id)}>
              <Play aria-hidden="true" />
              {t('decks.page.menu.studyNow')}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link to={deckRoute(deck.id)}>
            <Plus aria-hidden="true" />
            {t('decks.page.menu.addCards')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onEdit(deck)}>
          <Pencil aria-hidden="true" />
          {t('decks.page.menu.edit')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(deck)}>
          <Trash2 aria-hidden="true" />
          {t('decks.page.menu.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
