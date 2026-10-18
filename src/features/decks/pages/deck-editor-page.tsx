import { CircleAlert, Pencil, Play, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ROUTES, studyDeckRoute } from '@/config/routes'
import { useLanguage } from '@/i18n/use-language'
import { formatNumber } from '@/lib/format'
import { usePageHeader } from '@/providers/page-header'
import { DeckFormDialog } from '../components/deck-form-dialog'
import { DecksEmptyState } from '../components/decks-empty-state'
import { CardEditorPanel } from '../components/editor/card-editor-panel'
import { CardList } from '../components/editor/card-list'
import { DeckEditorHeader } from '../components/editor/deck-editor-header'
import { DeleteCardDialog } from '../components/editor/delete-card-dialog'
import { BulkImportPanel } from '../components/import/bulk-import-panel'
import { useDeckEditor } from '../hooks/use-deck-editor'

type EditorTab = 'cards' | 'import'

const TAB_CLASS =
  'h-11 flex-none gap-2 px-4 text-[15px] font-medium data-[state=active]:text-foreground max-[699px]:flex-1'

export function DeckEditorPage() {
  const { deckId = '' } = useParams()

  return <DeckEditor key={deckId} deckId={deckId} />
}

function DeckEditor({ deckId }: { deckId: string }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const editor = useDeckEditor(deckId)
  const [tab, setTab] = useState<EditorTab>('cards')
  const [editingDetails, setEditingDetails] = useState(false)
  const { deck } = editor

  const header = useMemo(
    () =>
      deck
        ? {
            title: deck.title,
            backTo: ROUTES.decks,
            action:
              deck.cardCount > 0 ? (
                <Button asChild variant="ghost" size="icon" className="size-10">
                  <Link to={studyDeckRoute(deck.id)} aria-label={t('decks.editor.studyShort')}>
                    <Play className="size-5" aria-hidden="true" />
                  </Link>
                </Button>
              ) : null,
          }
        : null,
    [deck, t],
  )
  usePageHeader(header)

  return (
    <div className="mx-auto w-full max-w-330 px-4 pt-4 pb-26 min-[700px]:px-7 min-[700px]:pt-6 min-[700px]:pb-14 min-[1100px]:px-10 min-[1100px]:pb-16">
      {editor.status === 'loading' && (
        <div aria-busy="true" aria-label={t('decks.editor.loading')} className="flex flex-col gap-4">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-125 rounded-2xl" />
        </div>
      )}

      {editor.status === 'error' && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{t('decks.editor.loadError')}</AlertDescription>
        </Alert>
      )}

      {editor.status === 'notFound' && (
        <DecksEmptyState
          title={t('decks.editor.notFound.title')}
          description={t('decks.editor.notFound.description')}
          action={
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-11 rounded-[10px] px-4.5 text-[14.5px] font-semibold"
            >
              <Link to={ROUTES.decks}>{t('decks.editor.notFound.back')}</Link>
            </Button>
          }
        />
      )}

      {editor.status === 'ready' && (
        <>
          <DeckEditorHeader deck={editor.deck} onEditDetails={() => setEditingDetails(true)} />
          <Tabs value={tab} onValueChange={(value) => setTab(value as EditorTab)}>
            <TabsList
              variant="line"
              aria-label={t('decks.editor.tabsLabel')}
              className="mb-5 h-auto! w-full justify-start border-b"
            >
              <TabsTrigger value="cards" className={TAB_CLASS}>
                <Pencil aria-hidden="true" />
                {t('decks.editor.cardsTab')}{' '}
                <span className="rounded-full bg-muted px-2 py-px text-xs font-semibold text-muted-foreground">
                  {formatNumber(editor.deck.cardCount, language)}
                </span>
              </TabsTrigger>
              <TabsTrigger value="import" className={TAB_CLASS}>
                <Upload aria-hidden="true" />
                {t('decks.editor.importTab')}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="cards">
              <div className="grid items-start gap-4 min-[1100px]:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
                <CardList
                  cards={editor.cards}
                  totalCards={editor.deck.cardCount}
                  selected={editor.selected}
                  isNew={editor.isNew}
                  draftFront={editor.values.front}
                  onSelect={editor.select}
                  onNew={() => void editor.newCard()}
                />
                <CardEditorPanel editor={editor} deckTitle={editor.deck.title} />
              </div>
            </TabsContent>
            <TabsContent value="import">
              <BulkImportPanel
                deckId={editor.deck.id}
                deckTitle={editor.deck.title}
                onCancel={() => setTab('cards')}
                onImported={(count) => {
                  setTab('cards')
                  void editor.showImported(count)
                }}
              />
            </TabsContent>
          </Tabs>
          <DeckFormDialog
            open={editingDetails}
            onOpenChange={setEditingDetails}
            deck={editor.deck}
            onSaved={() => void editor.refresh()}
          />
          <DeleteCardDialog
            card={editor.deleting}
            onOpenChange={(open) => !open && editor.setDeleting(null)}
            onConfirm={editor.confirmDelete}
          />
        </>
      )}
    </div>
  )
}
