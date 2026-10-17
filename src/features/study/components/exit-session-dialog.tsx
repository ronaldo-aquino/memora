import { useTranslation } from 'react-i18next'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

type ExitSessionDialogProps = {
  open: boolean
  reviewed: number
  total: number
  onKeep: () => void
  onEnd: () => void
}

export function ExitSessionDialog({ open, reviewed, total, onKeep, onEnd }: ExitSessionDialogProps) {
  const { t } = useTranslation()

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onKeep()}>
      <AlertDialogContent className="rounded-[18px] bg-card">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-heading text-xl font-semibold">
            {t('study.exitDialog.title')}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t('study.exitDialog.description', { reviewed, total, left: total - reviewed })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onEnd}>{t('study.exitDialog.end')}</AlertDialogCancel>
          <AlertDialogAction onClick={onKeep}>{t('study.exitDialog.keep')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
