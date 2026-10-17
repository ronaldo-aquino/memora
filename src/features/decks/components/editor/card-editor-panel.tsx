import { Check, ChevronLeft, ChevronRight, CircleAlert, Copy, Plus, Trash2, type LucideIcon } from 'lucide-react'
import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslateError } from '@/i18n/use-translate-error'
import { cn } from '@/lib/utils'
import type { useDeckEditor } from '../../hooks/use-deck-editor'
import { CARD_BACK_MAX_LENGTH, CARD_FRONT_MAX_LENGTH } from '../../schemas/card-schema'
import { CardPreview } from './card-preview'
import { SideTag } from './side-tag'

type CardEditorPanelProps = { editor: ReturnType<typeof useDeckEditor>; deckTitle: string }

function ToolButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
  danger?: boolean
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          className={cn('size-10', danger && 'text-destructive hover:text-destructive')}
        >
          <Icon className="size-5" aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function CardEditorPanel({ editor, deckTitle }: CardEditorPanelProps) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const titleId = useId()
  const { form, isNew, selected, cards, values, message } = editor

  const sideField = (side: 'front' | 'back') => {
    const max = side === 'front' ? CARD_FRONT_MAX_LENGTH : CARD_BACK_MAX_LENGTH
    const id = `card-${side}`
    return (
      <Controller
        name={side}
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor={id} className="gap-2 text-[13.5px] font-semibold">
                <SideTag side={side} />
                {t(side === 'front' ? 'decks.editor.frontLabel' : 'decks.editor.backLabel')}
              </FieldLabel>
              <span className="text-[13px] text-muted-foreground">
                {t('decks.editor.counter', { length: field.value.length, max })}
              </span>
            </div>
            <Textarea
              {...field}
              id={id}
              rows={side === 'front' ? 4 : 5}
              maxLength={max}
              placeholder={t(side === 'front' ? 'decks.editor.frontPlaceholder' : 'decks.editor.backPlaceholder')}
              aria-invalid={fieldState.invalid}
              className={cn(
                'rounded-[10px] px-3.5 py-3 text-[15px] md:text-[15px]',
                side === 'front' ? 'min-h-28' : 'min-h-34',
              )}
            />
            {fieldState.error && (
              <FieldError className="flex items-center gap-1.5 text-[13px] font-medium">
                <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                {translateError(fieldState.error.message, { max })}
              </FieldError>
            )}
          </Field>
        )}
      />
    )
  }

  return (
    <section aria-labelledby={titleId} className="min-w-0 rounded-2xl border bg-card p-5 min-[700px]:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={titleId} className="text-[15.5px] font-semibold">
            {isNew
              ? t('decks.editor.newHeading')
              : t('decks.editor.heading', { index: selected + 1, total: cards.length })}
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {t(isNew ? 'decks.editor.newSubheading' : 'decks.editor.subheading')}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <ToolButton
            icon={ChevronLeft}
            label={t('decks.editor.previous')}
            onClick={editor.previous}
            disabled={isNew || selected <= 0}
          />
          <ToolButton
            icon={ChevronRight}
            label={t('decks.editor.next')}
            onClick={editor.next}
            disabled={isNew || selected >= cards.length - 1}
          />
          <span className="mx-1.5 h-6 w-px bg-border" aria-hidden="true" />
          <ToolButton icon={Copy} label={t('decks.editor.duplicate')} onClick={editor.duplicate} disabled={isNew} />
          <ToolButton
            icon={Trash2}
            label={t('decks.editor.delete')}
            onClick={() => editor.selectedCard && editor.setDeleting(editor.selectedCard)}
            disabled={isNew}
            danger
          />
        </div>
      </div>

      <form
        noValidate
        onSubmit={editor.save}
        className="grid gap-6 min-[1280px]:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]"
      >
        <div className="flex flex-col gap-5 max-[1279px]:order-2">
          {sideField('front')}
          {sideField('back')}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="submit" size="lg" className="h-11 rounded-[10px] px-4.5 text-[14.5px] font-semibold">
              <Check aria-hidden="true" />
              {t(isNew ? 'decks.editor.add' : 'decks.editor.save')}
            </Button>
            {isNew ? (
              <Button type="button" variant="ghost" size="lg" className="h-11 text-[14.5px]" onClick={editor.clear}>
                {t('decks.editor.clear')}
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="h-11 text-[14.5px]"
                onClick={() => void editor.newCard()}
              >
                <Plus aria-hidden="true" />
                {t('decks.editor.addAnother')}
              </Button>
            )}
            <span role="status" className="text-[13px] font-medium text-success">
              {message && t(`decks.editor.messages.${message.type}`, { count: message.count })}
            </span>
          </div>
        </div>
        <CardPreview
          deckTitle={deckTitle}
          front={values.front}
          back={values.back}
          side={editor.previewSide}
          onSideChange={editor.setPreviewSide}
        />
      </form>
    </section>
  )
}
