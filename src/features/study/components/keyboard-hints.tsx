import { useTranslation } from 'react-i18next'
import { Kbd } from './kbd'

export function KeyboardHints() {
  const { t } = useTranslation()

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground max-[699px]:hidden"
      aria-hidden="true"
    >
      <span className="flex items-center gap-1.5">
        <Kbd>{t('study.hints.space')}</Kbd>
        {t('study.hints.reveal')}
      </span>
      <span className="flex items-center gap-1">
        {['1', '2', '3', '4'].map((key) => (
          <Kbd key={key}>{key}</Kbd>
        ))}
        <span className="ml-0.5">{t('study.hints.rate')}</span>
      </span>
      <span className="flex items-center gap-1.5">
        <Kbd>P</Kbd>
        {t('study.hints.pause')}
      </span>
      <span className="flex items-center gap-1.5">
        <Kbd>{t('study.hints.esc')}</Kbd>
        {t('study.hints.exit')}
      </span>
    </div>
  )
}
