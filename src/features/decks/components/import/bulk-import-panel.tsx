import { useCardImport } from '../../hooks/use-card-import'
import { DiscardImportDialog } from './discard-import-dialog'
import { ImportContentStep } from './import-content-step'
import { ImportGuide } from './import-guide'
import { ImportMappingStep } from './import-mapping-step'
import { ImportPreviewStep } from './import-preview-step'
import { ImportSummary } from './import-summary'

type BulkImportPanelProps = {
  deckId: string
  deckTitle: string
  onImported: (count: number) => void
  onCancel: () => void
}

export function BulkImportPanel({ deckId, deckTitle, onImported, onCancel }: BulkImportPanelProps) {
  const importer = useCardImport({ deckId, onImported, onCancel })

  return (
    <div className="grid items-start gap-4 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,23rem)]">
      <div className="flex min-w-0 flex-col gap-4">
        <ImportContentStep importer={importer} />
        {importer.hasContent && (
          <>
            <ImportMappingStep importer={importer} />
            <ImportPreviewStep importer={importer} />
          </>
        )}
      </div>
      <aside className="flex min-w-0 flex-col gap-4 min-[1100px]:sticky min-[1100px]:top-6">
        <ImportSummary importer={importer} deckTitle={deckTitle} />
        <ImportGuide />
      </aside>
      <DiscardImportDialog
        open={importer.discarding}
        rowCount={importer.result.rows.length}
        onOpenChange={importer.setDiscarding}
        onConfirm={importer.discard}
      />
    </div>
  )
}
