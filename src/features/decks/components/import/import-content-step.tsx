import { CircleAlert, Clipboard, FileText, Upload, X } from 'lucide-react'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { ImportSource, useCardImport } from '../../hooks/use-card-import'
import { StepCard } from './step-card'

const KILOBYTE = 1024

function formatSize(bytes: number) {
  if (bytes < KILOBYTE) return `${bytes} B`
  if (bytes < KILOBYTE * KILOBYTE) return `${(bytes / KILOBYTE).toFixed(1)} KB`
  return `${(bytes / KILOBYTE / KILOBYTE).toFixed(1)} MB`
}

export function ImportContentStep({ importer }: { importer: ReturnType<typeof useCardImport> }) {
  const { t } = useTranslation()
  const [dragging, setDragging] = useState(false)
  const lineCount = importer.text.split(/\r?\n/).filter((line) => line.trim()).length

  return (
    <StepCard step={1} title={t('decks.import.step1.title')} description={t('decks.import.step1.description')}>
      <Tabs value={importer.source} onValueChange={(value) => importer.setSource(value as ImportSource)}>
        <TabsList aria-label={t('decks.import.sourceLabel')} className="mb-4 h-auto! rounded-xl bg-muted p-1">
          <TabsTrigger value="paste" className="h-9 gap-2 px-3.5 text-[13.5px] font-semibold">
            <Clipboard aria-hidden="true" />
            {t('decks.import.paste')}
          </TabsTrigger>
          <TabsTrigger value="file" className="h-9 gap-2 px-3.5 text-[13.5px] font-semibold">
            <Upload aria-hidden="true" />
            {t('decks.import.file')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="paste" className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="import-text" className="text-[13.5px] font-semibold">
              {t('decks.import.textLabel')}
            </Label>
            <Button type="button" variant="ghost" size="sm" onClick={importer.loadExample}>
              {t('decks.import.insertExample')}
            </Button>
          </div>
          <Textarea
            id="import-text"
            spellCheck={false}
            value={importer.text}
            onChange={(event) => importer.setText(event.target.value)}
            placeholder={t('decks.import.textPlaceholder')}
            className="min-h-60 rounded-[10px] px-3.5 py-3 font-mono text-[14px] md:text-[14px]"
          />
          <p className="text-[13px] text-muted-foreground">
            <Trans
              i18nKey="decks.import.formatHint"
              components={{
                front: <span className="font-mono font-semibold text-primary" />,
                back: <span className="font-mono font-semibold text-success" />,
              }}
            />
          </p>
        </TabsContent>

        <TabsContent value="file" className="flex flex-col gap-3">
          {importer.file ? (
            <div className="flex items-center gap-3 rounded-xl border bg-secondary p-3">
              <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-accent text-accent-foreground">
                <FileText className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-sm">{importer.file.name}</strong>
                <span className="text-[13px] text-muted-foreground">
                  {t('decks.import.fileMeta', { size: formatSize(importer.file.size), count: lineCount })}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t('decks.import.removeFile')}
                onClick={importer.removeFile}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <>
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setDragging(false)
                  const dropped = event.dataTransfer.files[0]
                  if (dropped) importer.upload(dropped)
                }}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-input bg-secondary px-6 py-12 text-center transition-colors',
                  dragging && 'border-primary bg-accent',
                )}
              >
                <input
                  type="file"
                  accept=".csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values"
                  aria-label={t('decks.import.drop.input')}
                  onChange={(event) => {
                    const selected = event.target.files?.[0]
                    if (selected) importer.upload(selected)
                    event.target.value = ''
                  }}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="mb-1 inline-flex size-11 items-center justify-center rounded-xl border bg-card text-primary">
                  <Upload className="size-5" aria-hidden="true" />
                </span>
                <strong className="text-[15px]">{t('decks.import.drop.title')}</strong>
                <span className="text-[13px] text-muted-foreground">{t('decks.import.drop.hint')}</span>
              </div>
              {importer.fileError && (
                <p role="alert" className="flex items-center gap-1.5 text-[13px] font-medium text-destructive">
                  <CircleAlert className="size-4" aria-hidden="true" />
                  {t(`decks.import.fileErrors.${importer.fileError}`)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 text-[13px] text-muted-foreground">{t('decks.import.noFile')}</span>
                <Button type="button" variant="ghost" size="sm" onClick={importer.loadSampleCsv}>
                  {t('decks.import.sampleCsv')}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={importer.loadSampleTsv}>
                  {t('decks.import.sampleTsv')}
                </Button>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </StepCard>
  )
}
