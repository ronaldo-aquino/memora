import { RefreshCw } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import type { PreviewSide } from '../../hooks/use-deck-editor'
import { SideTag } from './side-tag'

type CardPreviewProps = {
  deckTitle: string
  front: string
  back: string
  side: PreviewSide
  onSideChange: (side: PreviewSide) => void
}

function textSize(text: string) {
  if (text.length > 120) return 'text-[22px] leading-snug'
  if (text.length > 60) return 'text-[28px] leading-tight'
  return 'text-[34px] leading-tight'
}

export function CardPreview({ deckTitle, front, back, side, onSideChange }: CardPreviewProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const frontText = front.trim() || t('decks.editor.preview.frontEmpty')
  const backText = back.trim() || t('decks.editor.preview.backEmpty')

  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 id={titleId} className="text-[13.5px] font-semibold">
          {t('decks.editor.preview.title')}
        </h3>
        <ToggleGroup
          type="single"
          value={side}
          onValueChange={(value) => value && onSideChange(value as PreviewSide)}
          aria-label={t('decks.editor.preview.side')}
          className="rounded-xl bg-muted p-1"
        >
          <ToggleGroupItem
            value="front"
            className="h-7.5 px-3 text-[12.5px] font-semibold data-[state=on]:bg-card data-[state=on]:shadow-xs"
          >
            {t('decks.editor.front')}
          </ToggleGroupItem>
          <ToggleGroupItem
            value="back"
            className="h-7.5 px-3 text-[12.5px] font-semibold data-[state=on]:bg-card data-[state=on]:shadow-xs"
          >
            {t('decks.editor.back')}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <button
        type="button"
        aria-label={t('decks.editor.preview.flip')}
        onClick={() => onSideChange(side === 'front' ? 'back' : 'front')}
        className="h-72 perspective-distant min-[700px]:h-77.5"
      >
        <div
          className={cn(
            'relative h-full transition-transform duration-500 transform-3d motion-reduce:transition-none',
            side === 'back' && 'rotate-y-180',
          )}
        >
          <div className="absolute inset-0 flex flex-col rounded-[18px] border bg-card p-5 shadow-lg backface-hidden">
            <div className="flex items-center justify-between gap-2">
              <SideTag side="front" />
              <span className="truncate text-xs text-muted-foreground">{deckTitle}</span>
            </div>
            <div className="flex flex-1 items-center justify-center px-2 text-center">
              <p
                className={cn('font-serif break-words', textSize(frontText), !front.trim() && 'text-muted-foreground')}
              >
                {frontText}
              </p>
            </div>
            <span className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <RefreshCw className="size-3.5" aria-hidden="true" />
              {t('decks.editor.preview.hint')}
            </span>
          </div>
          <div className="absolute inset-0 flex rotate-y-180 flex-col rounded-[18px] border bg-card p-5 shadow-lg backface-hidden">
            <SideTag side="back" className="self-end" />
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-2 text-center">
              <p className="max-w-full truncate text-[15px] text-muted-foreground">{frontText}</p>
              <hr className="w-16 border-input" />
              <p className={cn('font-serif break-words', textSize(backText), !back.trim() && 'text-muted-foreground')}>
                {backText}
              </p>
            </div>
          </div>
        </div>
      </button>
      <p className="text-center text-[13px] text-muted-foreground">{t('decks.editor.preview.note')}</p>
    </section>
  )
}
