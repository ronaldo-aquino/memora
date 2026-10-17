import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import type { useCardImport } from '../../hooks/use-card-import'
import type { ImportRow } from '../../lib/card-import'
import { StepCard } from './step-card'

const PREVIEW_LIMIT = 50

const STATUS_STYLE = {
  ok: { icon: CircleCheck, className: 'text-success' },
  warning: { icon: TriangleAlert, className: 'text-warning' },
  error: { icon: CircleAlert, className: 'text-destructive' },
} as const

export function ImportPreviewStep({ importer }: { importer: ReturnType<typeof useCardImport> }) {
  const { t } = useTranslation()
  const { rows, counts } = importer.result
  const issueCount = counts.warning + counts.error
  const visible = importer.issuesOnly ? rows.filter((row) => row.status !== 'ok') : rows
  const shown = visible.slice(0, PREVIEW_LIMIT)
  const statusText = (row: ImportRow) => t(`decks.import.status.${row.issue ?? 'ok'}`)

  return (
    <StepCard
      step={3}
      title={t('decks.import.step3.title')}
      description={[
        t('decks.import.step3.rows', { count: rows.length }),
        t('decks.import.step3.ready', { count: counts.importable }),
        t('decks.import.step3.fixing', { count: counts.error }),
      ].join(' · ')}
      aside={
        <ToggleGroup
          type="single"
          value={importer.issuesOnly ? 'issues' : 'all'}
          onValueChange={(value) => value && importer.setIssuesOnly(value === 'issues')}
          aria-label={t('decks.import.rowsFilter')}
          className="rounded-xl bg-muted p-1"
        >
          <ToggleGroupItem
            value="all"
            className="h-7.5 px-3 text-[12.5px] font-semibold data-[state=on]:bg-card data-[state=on]:shadow-xs"
          >
            {t('decks.import.allRows')}
          </ToggleGroupItem>
          <ToggleGroupItem
            value="issues"
            className="h-7.5 px-3 text-[12.5px] font-semibold data-[state=on]:bg-card data-[state=on]:shadow-xs"
          >
            {t('decks.import.issues', { count: issueCount })}
          </ToggleGroupItem>
        </ToggleGroup>
      }
    >
      <div className="overflow-hidden rounded-xl border">
        <Table aria-label={t('decks.import.table.label')} className="table-fixed text-[13.5px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-10 w-16 pl-3.5 text-xs">{t('decks.import.table.line')}</TableHead>
              <TableHead className="h-10 text-xs">{t('decks.import.table.front')}</TableHead>
              <TableHead className="h-10 text-xs">{t('decks.import.table.back')}</TableHead>
              <TableHead className="h-10 w-44 pr-3.5 text-xs max-[699px]:w-32">
                {t('decks.import.table.status')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((row) => {
              const { icon: Icon, className } = STATUS_STYLE[row.status]
              return (
                <TableRow
                  key={row.line}
                  className={cn('hover:bg-transparent', row.status === 'error' && 'bg-destructive-soft/40')}
                >
                  <TableCell className="py-2.5 pl-3.5 text-muted-foreground">
                    {t('decks.import.table.lineNumber', { line: row.line })}
                  </TableCell>
                  <TableCell className="truncate py-2.5">{row.front}</TableCell>
                  <TableCell className="truncate py-2.5">{row.back}</TableCell>
                  <TableCell className="py-2.5 pr-3.5">
                    <span className={cn('flex items-center gap-1.5 text-[12.5px] font-semibold', className)}>
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{statusText(row)}</span>
                    </span>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        {importer.issuesOnly && !visible.length && (
          <p className="border-t px-4 py-3 text-[13px] text-muted-foreground">{t('decks.import.noIssues')}</p>
        )}
        {visible.length > PREVIEW_LIMIT && (
          <p className="border-t px-4 py-3 text-[13px] text-muted-foreground">
            {t('decks.import.moreRows', { count: visible.length - PREVIEW_LIMIT })}
          </p>
        )}
      </div>
    </StepCard>
  )
}
