import { LogOut } from 'lucide-react'
import { useState } from 'react'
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
import { Button } from '@/components/ui/button'
import { useSignOut } from '@/features/auth'
import { SettingsSection } from './settings-section'

export function AccountSection() {
  const { t } = useTranslation()
  const signOut = useSignOut()
  const [confirming, setConfirming] = useState(false)

  return (
    <SettingsSection title={t('settings.account.title')}>
      <div className="flex items-center justify-between gap-4 px-5 py-4 max-[699px]:flex-col max-[699px]:items-stretch max-[699px]:gap-3">
        <div className="min-w-0">
          <strong className="block text-[14.5px] font-semibold max-[699px]:sr-only">
            {t('settings.account.signOut')}
          </strong>
          <span className="text-[13px] text-muted-foreground">{t('settings.account.signOutHint')}</span>
        </div>
        <Button
          variant="outline"
          className="h-10 shrink-0 rounded-[10px] px-4 font-semibold max-[699px]:h-13 max-[699px]:w-full max-[699px]:rounded-xl max-[699px]:text-base"
          onClick={() => setConfirming(true)}
        >
          <LogOut aria-hidden="true" />
          {t('settings.account.signOut')}
        </Button>
      </div>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent className="rounded-[18px] bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-xl font-semibold">
              {t('settings.account.confirmTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>{t('settings.account.confirmDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('settings.account.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void signOut()}>{t('settings.account.signOut')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  )
}
