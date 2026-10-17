import { Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { deckRoute } from '@/config/routes'
import type { Deck } from '../api/decks-repository'
import { DeckFormDialog } from './deck-form-dialog'

type CreateDeckDialogProps = {
  trigger?: ReactNode
  onCreated?: (deck: Deck) => void
}

export function CreateDeckDialog({ trigger, onCreated }: CreateDeckDialogProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <DeckFormDialog
      open={open}
      onOpenChange={setOpen}
      onSaved={(deck) => {
        navigate(deckRoute(deck.id))
        onCreated?.(deck)
      }}
      trigger={
        trigger ?? (
          <Button variant="outline" size="lg" className="h-11 rounded-[10px] px-4.5 text-[14.5px] font-semibold">
            <Plus aria-hidden="true" />
            {t('decks.create.trigger')}
          </Button>
        )
      }
    />
  )
}
