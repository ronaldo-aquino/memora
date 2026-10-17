import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { PASSWORD_STRENGTH_LEVELS, type PasswordStrength } from '../lib/password-strength'

const SEGMENT_COLORS: Record<PasswordStrength, string> = {
  0: '',
  1: 'bg-strength-1',
  2: 'bg-strength-2',
  3: 'bg-strength-3',
  4: 'bg-strength-4',
}

type PasswordStrengthMeterProps = {
  strength: PasswordStrength
  hintId: string
}

export function PasswordStrengthMeter({ strength, hintId }: PasswordStrengthMeterProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1 rounded-full bg-strength-empty transition-colors',
              segment <= strength && SEGMENT_COLORS[strength],
            )}
          />
        ))}
      </div>
      <div id={hintId} className="flex justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {t('password.strength')}{' '}
          <strong className="font-semibold">{t(`password.levels.${PASSWORD_STRENGTH_LEVELS[strength]}`)}</strong>
        </span>
        <span>{t('signUp.passwordHint')}</span>
      </div>
    </div>
  )
}
