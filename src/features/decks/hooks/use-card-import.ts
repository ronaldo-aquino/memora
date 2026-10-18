import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useTranslateError } from '@/i18n/use-translate-error'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError } from '@/lib/errors/app-error'
import { useServices } from '@/services/use-services'
import { parseImport, type ImportDelimiter } from '../lib/card-import'
import { SAMPLE_CSV, SAMPLE_PASTE, SAMPLE_TSV } from '../lib/import-samples'

export type ImportSource = 'paste' | 'file'
export type ImportFileError = 'fileTooLarge' | 'fileType'

export const IMPORT_MAX_FILE_BYTES = 5 * 1024 * 1024
const ACCEPTED_EXTENSIONS = ['.csv', '.tsv', '.txt']

type ImportFile = { name: string; size: number }

type UseCardImportOptions = {
  deckId: string
  onImported: (count: number) => void
  onCancel: () => void
}

export function useCardImport({ deckId, onImported, onCancel }: UseCardImportOptions) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { cards, analytics } = useServices()
  const [source, setSource] = useState<ImportSource>('paste')
  const [text, setText] = useState('')
  const [file, setFile] = useState<ImportFile | null>(null)
  const [fileError, setFileError] = useState<ImportFileError | null>(null)
  const [delimiter, setDelimiter] = useState<ImportDelimiter>('auto')
  const [hasHeader, setHasHeader] = useState(false)
  const [frontColumn, setFrontColumn] = useState(0)
  const [backColumn, setBackColumn] = useState(1)
  const [issuesOnly, setIssuesOnly] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const [importing, setImporting] = useState(false)

  const result = parseImport({ text, delimiter, hasHeader, frontColumn, backColumn })
  const hasContent = text.trim().length > 0

  const reset = () => {
    setText('')
    setFile(null)
    setFileError(null)
    setDelimiter('auto')
    setHasHeader(false)
    setFrontColumn(0)
    setBackColumn(1)
    setIssuesOnly(false)
  }

  const loadFile = (name: string, content: string, size: number, header = false) => {
    setFile({ name, size })
    setFileError(null)
    setText(content)
    setDelimiter('auto')
    setHasHeader(header)
  }

  const upload = async (selected: File) => {
    const lowerName = selected.name.toLowerCase()
    if (!ACCEPTED_EXTENSIONS.some((extension) => lowerName.endsWith(extension))) {
      setFileError('fileType')
      return
    }
    if (selected.size > IMPORT_MAX_FILE_BYTES) {
      setFileError('fileTooLarge')
      return
    }
    loadFile(selected.name, await selected.text(), selected.size)
  }

  const confirm = async () => {
    const valid = result.rows.filter((row) => row.status !== 'error')
    if (!valid.length || result.sameColumn) return
    setImporting(true)
    try {
      await cards.importCards(
        deckId,
        valid.map(({ front, back }) => ({ front, back })),
      )
    } catch (error) {
      toast.error(translateError(toAppError(error).code))
      return
    } finally {
      setImporting(false)
    }
    const skipped = result.counts.error
    safeTrack(() => analytics.capture('cards_imported', { count: valid.length, skipped, source }))
    toast.success(
      [
        t('decks.import.imported', { count: valid.length }),
        skipped ? t('decks.import.skipped', { count: skipped }) : null,
      ]
        .filter(Boolean)
        .join(' · '),
    )
    reset()
    onImported(valid.length)
  }

  return {
    source,
    setSource,
    text,
    setText,
    file,
    fileError,
    upload: (selected: File) => void upload(selected),
    removeFile: reset,
    loadExample: () => setText(SAMPLE_PASTE),
    loadSampleCsv: () => loadFile(t('decks.import.sampleCsvName'), SAMPLE_CSV, SAMPLE_CSV.length, true),
    loadSampleTsv: () => loadFile(t('decks.import.sampleTsvName'), SAMPLE_TSV, SAMPLE_TSV.length),
    delimiter,
    setDelimiter,
    hasHeader,
    setHasHeader,
    frontColumn,
    setFrontColumn,
    backColumn,
    setBackColumn,
    swapColumns: () => {
      setFrontColumn(backColumn)
      setBackColumn(frontColumn)
    },
    issuesOnly,
    setIssuesOnly,
    result,
    hasContent,
    canImport: result.counts.importable > 0 && !result.sameColumn && !importing,
    confirm: () => void confirm(),
    cancel: () => (hasContent ? setDiscarding(true) : onCancel()),
    discarding,
    setDiscarding,
    discard: () => {
      setDiscarding(false)
      reset()
    },
  }
}
