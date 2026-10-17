import { Trans, useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Kbd } from './kbd'

type StudyCardProps = {
  front: string
  back: string
  deckTitle: string
  revealed: boolean
  animate?: boolean
  onReveal: () => void
}

function textSize(text: string) {
  if (text.length > 120) return 'text-[22px] leading-snug min-[700px]:text-[26px]'
  if (text.length > 50) return 'text-[26px] leading-tight min-[700px]:text-[32px]'
  return 'text-[32px] leading-tight min-[700px]:text-[44px]'
}

function SideLabel({ side }: { side: 'question' | 'answer' }) {
  const { t } = useTranslation()
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-md px-2 text-[11px] font-bold tracking-[.07em] uppercase',
        side === 'question' ? 'bg-accent text-accent-foreground' : 'bg-success-soft text-success',
      )}
    >
      {t(`study.${side}`)}
    </span>
  )
}

export function StudyCard({ front, back, deckTitle, revealed, animate = true, onReveal }: StudyCardProps) {
  const { t } = useTranslation()
  const face =
    'absolute inset-0 flex flex-col rounded-[22px] border bg-card p-5 shadow-xl backface-hidden min-[700px]:p-7'

  return (
    <button
      type="button"
      onClick={onReveal}
      aria-label={t(revealed ? 'study.answerShown' : 'study.revealCard')}
      className="block h-full w-full perspective-distant"
    >
      <div
        className={cn(
          'relative h-full transition-transform duration-500 transform-3d motion-reduce:transition-none',
          !animate && 'transition-none',
          revealed && 'rotate-y-180',
        )}
      >
        <div className={face}>
          <div className="flex items-center justify-between gap-3">
            <SideLabel side="question" />
            <span className="truncate text-[13px] text-muted-foreground">{deckTitle}</span>
          </div>
          <div className="flex flex-1 items-center justify-center px-2 text-center">
            <p className={cn('font-serif break-words', textSize(front))}>{front}</p>
          </div>
          <p className="text-center text-[13px] text-muted-foreground">
            <span className="min-[700px]:hidden">{t('study.revealHintTouch')}</span>
            <span className="max-[699px]:hidden">
              <Trans i18nKey="study.revealHint" components={{ kbd: <Kbd className="mx-0.5" /> }} />
            </span>
          </p>
        </div>
        <div className={cn(face, 'rotate-y-180')}>
          <div className="flex items-center justify-between gap-3">
            <SideLabel side="answer" />
            <span className="truncate text-[13px] text-muted-foreground">{deckTitle}</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-3.5 px-2 text-center">
            <p className="max-w-full text-[15px] break-words text-muted-foreground min-[700px]:text-base">{front}</p>
            <hr className="w-16 border-input" />
            <p className={cn('font-serif break-words', textSize(back))}>{back}</p>
          </div>
          <p className="text-center text-[13px] text-muted-foreground">{t('study.rateHint')}</p>
        </div>
      </div>
    </button>
  )
}
