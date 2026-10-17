import { Check, CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { useCardImport } from '../../hooks/use-card-import'

export function ImportSummary({
  importer,
  deckTitle,
}: {
  importer: ReturnType<typeof useCardImport>
  deckTitle: string
}) {
  const { t } = useTranslation()
  const labelId = useId()
  const { counts } = importer.result
  const lines = [
    { key: 'valid', icon: CircleCheck, className: 'text-success', value: counts.importable },
    { key: 'warnings', icon: TriangleAlert, className: 'text-warning', value: counts.warning },
    { key: 'errors', icon: CircleAlert, className: 'text-destructive', value: counts.error },
  ] as const

  return (
    <section
      aria-labelledby={labelId}
      aria-live="polite"
      className="flex flex-col gap-4 rounded-2xl border bg-card p-6"
    >
      <h2 id={labelId} className="sr-only">
        {t('decks.import.summary.label')}
      </h2>
      <div>
        <p className="text-[13px] text-muted-foreground">{t('decks.import.summary.into')}</p>
        <p className="mt-0.5 text-[15.5px] font-semibold">{deckTitle}</p>
      </div>
      <p>
        <span className="font-heading text-5xl font-semibold tracking-tight">{counts.importable}</span>{' '}
        <span className="text-muted-foreground">{t('decks.import.summary.cards', { count: counts.importable })}</span>
      </p>
      <div className="flex flex-col gap-2.5 text-[13.5px]">
        {lines.map(({ key, icon: Icon, className, value }) => (
          <div key={key} className="flex items-center justify-between gap-2">
            <span className={`flex items-center gap-1.5 font-semibold ${className}`}>
              <Icon className="size-4" aria-hidden="true" />
              {t(`decks.import.summary.${key}`)}
            </span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2.5">
        <Button
          size="lg"
          className="h-12 rounded-xl text-[15px] font-semibold"
          disabled={!importer.canImport}
          onClick={importer.confirm}
        >
          <Check aria-hidden="true" />
          {counts.importable
            ? t('decks.import.summary.import', { count: counts.importable })
            : t('decks.import.summary.nothing')}
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="h-12 rounded-xl text-[15px] font-semibold"
          onClick={importer.cancel}
        >
          {t('decks.import.summary.cancel')}
        </Button>
      </div>
    </section>
  )
}
