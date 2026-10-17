import { ArrowLeftRight, CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { useCardImport } from '../../hooks/use-card-import'
import type { ImportColumn, ImportDelimiter } from '../../lib/card-import'
import { SideTag } from '../editor/side-tag'
import { StepCard } from './step-card'

const DELIMITERS: ImportDelimiter[] = ['auto', 'semicolon', 'comma', 'tab']
const TRIGGER_CLASS = 'h-11! w-full rounded-[10px] bg-card px-3.5 text-[14.5px]'

export function ImportMappingStep({ importer }: { importer: ReturnType<typeof useCardImport> }) {
  const { t } = useTranslation()
  const { columns, detected, sameColumn } = importer.result
  const columnLabel = (column: ImportColumn) =>
    column.name
      ? t('decks.import.namedColumn', { name: column.name, index: column.index + 1 })
      : t('decks.import.column', { index: column.index + 1 })

  const columnBox = (side: 'front' | 'back') => {
    const value = side === 'front' ? importer.frontColumn : importer.backColumn
    const onChange = side === 'front' ? importer.setFrontColumn : importer.setBackColumn
    const sample = columns[value]?.sample ?? ''
    return (
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col gap-2.5 rounded-xl border p-4',
          side === 'front' ? 'border-primary/30 bg-accent/50' : 'border-success/30 bg-success-soft/50',
        )}
      >
        <SideTag side={side} className="self-start" />
        <span className="sr-only">{t(side === 'front' ? 'decks.import.frontSide' : 'decks.import.backSide')}</span>
        <Select value={String(value)} onValueChange={(next) => onChange(Number(next))}>
          <SelectTrigger
            aria-label={t(side === 'front' ? 'decks.import.frontColumn' : 'decks.import.backColumn')}
            className={TRIGGER_CLASS}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {columns.map((column) => (
              <SelectItem key={column.index} value={String(column.index)}>
                {columnLabel(column)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="truncate text-[13px] text-muted-foreground">
          {t('decks.import.sample', { value: sample })}
        </span>
      </div>
    )
  }

  return (
    <StepCard step={2} title={t('decks.import.step2.title')} description={t('decks.import.step2.description')}>
      <div className="mb-4 flex flex-wrap items-end gap-4">
        <div className="flex min-w-60 flex-1 flex-col gap-2">
          <Label htmlFor="import-delimiter" className="text-[13.5px] font-semibold">
            {t('decks.import.separator')}
          </Label>
          <Select value={importer.delimiter} onValueChange={(next) => importer.setDelimiter(next as ImportDelimiter)}>
            <SelectTrigger id="import-delimiter" className={TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {DELIMITERS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option === 'auto'
                    ? t('decks.import.separators.auto', { name: t(`decks.import.separatorNames.${detected}`) })
                    : t(`decks.import.separators.${option}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex h-11 items-center gap-2.5">
          <Checkbox
            id="import-header"
            checked={importer.hasHeader}
            onCheckedChange={(checked) => importer.setHasHeader(checked === true)}
            className="size-4.5"
          />
          <Label htmlFor="import-header" className="text-sm font-normal">
            {t('decks.import.header')}
          </Label>
        </div>
      </div>

      <div className="flex items-center gap-3 max-[699px]:flex-col max-[699px]:items-stretch">
        {columnBox('front')}
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t('decks.import.swap')}
          onClick={importer.swapColumns}
          className="size-11 self-center rounded-[10px] max-[699px]:rotate-90"
        >
          <ArrowLeftRight aria-hidden="true" />
        </Button>
        {columnBox('back')}
      </div>

      {sameColumn && (
        <Alert variant="destructive" className="mt-3.5 border-destructive/30 bg-destructive-soft">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{t('decks.import.sameColumn')}</AlertDescription>
        </Alert>
      )}
    </StepCard>
  )
}
