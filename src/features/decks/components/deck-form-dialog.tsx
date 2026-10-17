import { CircleAlert, LoaderCircle, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useTranslateError } from '@/i18n/use-translate-error'
import type { Deck } from '../api/decks-repository'
import { useDeckForm } from '../hooks/use-deck-form'
import { DECK_DESCRIPTION_MAX_LENGTH, DECK_TITLE_MAX_LENGTH } from '../schemas/deck-schema'

const FIELD_CLASS = 'rounded-[10px] px-3.5 text-[15px] md:text-[15px]'
const ACTION_CLASS = 'h-11 rounded-[10px] px-4.5 text-[14.5px] font-semibold max-[699px]:w-full'
const MOBILE_SHEET_CLASS =
  'max-[699px]:top-auto max-[699px]:bottom-0 max-[699px]:left-0 max-[699px]:max-w-none max-[699px]:translate-x-0 max-[699px]:translate-y-0 max-[699px]:rounded-b-none max-[699px]:rounded-t-[22px] max-[699px]:px-4 max-[699px]:pt-3 max-[699px]:pb-[calc(20px+env(safe-area-inset-bottom))]'

type DeckFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  deck?: Deck | null
  trigger?: ReactNode
  onSaved?: (deck: Deck) => void
}

export function DeckFormDialog({ open, onOpenChange, deck, trigger, onSaved }: DeckFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className={`gap-4 rounded-[18px] bg-card p-6 text-card-foreground sm:max-w-[470px] ${MOBILE_SHEET_CLASS}`}
      >
        <span className="mx-auto mb-1 hidden h-1 w-10 rounded-full bg-input max-[699px]:block" aria-hidden="true" />
        <DeckForm
          deck={deck}
          onSaved={(saved) => {
            onOpenChange(false)
            onSaved?.(saved)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

function DeckForm({ deck, onSaved }: { deck?: Deck | null; onSaved: (deck: Deck) => void }) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { form, handleSubmit, rootError, isEditing } = useDeckForm({ deck, onSaved })
  const { isSubmitting } = form.formState
  const texts = isEditing ? 'decks.edit' : 'decks.create'

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <DialogTitle className="font-heading text-xl leading-tight font-semibold">{t(`${texts}.title`)}</DialogTitle>
          <DialogDescription className="text-[13px]">{t(`${texts}.description`)}</DialogDescription>
        </div>
        <DialogClose asChild>
          <Button type="button" variant="ghost" size="icon" aria-label={t('decks.create.close')} className="size-11">
            <X className="size-5" aria-hidden="true" />
          </Button>
        </DialogClose>
      </div>

      <Controller
        name="title"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel htmlFor="deck-title" className="text-[13.5px] font-semibold">
              {t('decks.create.name')}
            </FieldLabel>
            <Input
              {...field}
              id="deck-title"
              autoFocus
              maxLength={DECK_TITLE_MAX_LENGTH}
              placeholder={t('decks.create.namePlaceholder')}
              aria-invalid={fieldState.invalid}
              className={`h-11.5 ${FIELD_CLASS}`}
            />
            {fieldState.error && (
              <FieldError className="flex items-center gap-1.5 text-[13px] font-medium">
                <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                {translateError(fieldState.error.message, { max: DECK_TITLE_MAX_LENGTH })}
              </FieldError>
            )}
          </Field>
        )}
      />

      <Controller
        name="description"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="deck-description" className="text-[13.5px] font-semibold">
                {t('decks.create.descriptionLabel')}
              </FieldLabel>
              <span className="text-[13px] text-muted-foreground">{t('decks.create.optional')}</span>
            </div>
            <Textarea
              {...field}
              id="deck-description"
              rows={3}
              maxLength={DECK_DESCRIPTION_MAX_LENGTH}
              placeholder={t('decks.create.descriptionPlaceholder')}
              aria-invalid={fieldState.invalid}
              className={`min-h-21 py-3 ${FIELD_CLASS}`}
            />
            {fieldState.error && (
              <FieldError className="text-[13px] font-medium">
                {translateError(fieldState.error.message, { max: DECK_DESCRIPTION_MAX_LENGTH })}
              </FieldError>
            )}
          </Field>
        )}
      />

      {rootError && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{translateError(rootError)}</AlertDescription>
        </Alert>
      )}

      <div className="mt-1 flex flex-wrap justify-end gap-2.5 max-[699px]:flex-col-reverse">
        <DialogClose asChild>
          <Button type="button" variant="outline" size="lg" className={ACTION_CLASS}>
            {t('decks.create.cancel')}
          </Button>
        </DialogClose>
        <Button type="submit" size="lg" disabled={isSubmitting} className={ACTION_CLASS}>
          {isSubmitting && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          {t(isSubmitting ? 'decks.create.submitting' : `${texts}.submit`)}
        </Button>
      </div>
    </form>
  )
}
