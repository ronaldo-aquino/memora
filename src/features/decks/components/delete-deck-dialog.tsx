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
import type { Deck } from '../api/decks-repository'

type DeleteDeckDialogProps = {
  deck: Deck | null
  onOpenChange: (open: boolean) => void
  onConfirm: (deck: Deck) => void
}

export function DeleteDeckDialog({ deck, onOpenChange, onConfirm }: DeleteDeckDialogProps) {
  const { t } = useTranslation()

  return (
    <AlertDialog open={Boolean(deck)} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-[18px] bg-card">
        {deck && (
          <>
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-destructive-soft text-destructive">
                <Trash2 aria-hidden="true" />
              </AlertDialogMedia>
              <AlertDialogTitle className="font-heading text-xl font-semibold">
                {t('decks.delete.title', { title: deck.title })}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t('decks.delete.description', { count: deck.cardCount })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('decks.delete.cancel')}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => onConfirm(deck)}>
                {t('decks.delete.confirm')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
