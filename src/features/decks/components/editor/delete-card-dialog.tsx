import { Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { Card } from '../../api/cards-repository'

type DeleteCardDialogProps = {
  card: Card | null
  onOpenChange: (open: boolean) => void
  onConfirm: (card: Card) => void
}

export function DeleteCardDialog({ card, onOpenChange, onConfirm }: DeleteCardDialogProps) {
  const { t } = useTranslation()

  return (
    <AlertDialog open={Boolean(card)} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-[18px] bg-card">
        {card && (
          <>
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-destructive-soft text-destructive">
                <Trash2 aria-hidden="true" />
              </AlertDialogMedia>
              <AlertDialogTitle className="font-heading text-xl font-semibold">
                {t('decks.editor.deleteCard.title')}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t('decks.editor.deleteCard.description', { front: card.front })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('decks.editor.deleteCard.cancel')}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => onConfirm(card)}>
                {t('decks.editor.deleteCard.confirm')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
