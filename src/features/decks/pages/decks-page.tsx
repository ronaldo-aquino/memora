import { CircleAlert, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/format'
import { CreateDeckDialog } from '../components/create-deck-dialog'
import { DeckCard } from '../components/deck-card'
import { DeckFilters } from '../components/deck-filters'
import { DeckFormDialog } from '../components/deck-form-dialog'
import { DeckTable } from '../components/deck-table'
import { DecksEmptyState } from '../components/decks-empty-state'
import { DecksToolbar } from '../components/decks-toolbar'
import { DeleteDeckDialog } from '../components/delete-deck-dialog'
import { useDeckLabels } from '../hooks/use-deck-labels'
import { useDecksPage } from '../hooks/use-decks-page'

const PRIMARY_ACTION_CLASS = 'h-11 rounded-[10px] px-4.5 text-[14.5px] font-semibold'

export function DecksPage() {
  const { t } = useTranslation()
  const page = useDecksPage()
  const labels = useDeckLabels(page.now)
  const { summary } = page
  const { language } = labels
  const hasDecks = page.decks.length > 0

  return (
    <div className="mx-auto w-full max-w-310 px-4 pt-4 pb-26 min-[700px]:px-7 min-[700px]:pt-7 min-[700px]:pb-14 min-[1100px]:px-10 min-[1100px]:pt-8 min-[1100px]:pb-16">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4 min-[700px]:mb-6">
        <div>
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight max-[699px]:sr-only">
            {t('decks.page.title')}
          </h1>
          {page.status === 'ready' && (
            <p className="mt-1.5 text-[15px] text-muted-foreground">
              {[
                t('decks.page.summary.decks', {
                  count: summary.deckCount,
                  value: formatNumber(summary.deckCount, language),
                }),
                t('decks.page.summary.cards', {
                  count: summary.cardCount,
                  value: formatNumber(summary.cardCount, language),
                }),
                t('decks.page.summary.due', {
                  count: summary.dueCount,
                  value: formatNumber(summary.dueCount, language),
                }),
              ].join(' · ')}
            </p>
          )}
        </div>
        <div className="hidden min-[700px]:block">
          <CreateDeckDialog
            onCreated={page.reload}
            trigger={
              <Button size="lg" className={PRIMARY_ACTION_CLASS}>
                <Plus aria-hidden="true" />
                {t('decks.create.trigger')}
              </Button>
            }
          />
        </div>
      </div>

      {page.status === 'loading' && (
        <div
          aria-busy="true"
          aria-label={t('decks.page.loading')}
          className="grid gap-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-62 rounded-2xl" />
          ))}
        </div>
      )}

      {page.status === 'error' && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{t('decks.page.loadError')}</AlertDescription>
        </Alert>
      )}

      {page.status === 'ready' && !hasDecks && (
        <DecksEmptyState
          title={t('decks.page.empty.title')}
          description={t('decks.page.empty.description')}
          action={
            <CreateDeckDialog
              onCreated={page.reload}
              trigger={
                <Button size="lg" className={PRIMARY_ACTION_CLASS}>
                  <Plus aria-hidden="true" />
                  {t('decks.page.empty.action')}
                </Button>
              }
            />
          }
        />
      )}

      {page.status === 'ready' && hasDecks && (
        <>
          <DecksToolbar
            query={page.query}
            setQuery={page.setQuery}
            sort={page.sort}
            setSort={page.setSort}
            view={page.view}
            setView={page.setView}
            isDesktop={page.isDesktop}
          />
          <DeckFilters filter={page.filter} counts={page.counts} onChange={page.setFilter} />

          {page.visibleDecks.length === 0 ? (
            <DecksEmptyState
              title={t('decks.page.noMatch.title')}
              description={
                page.query.trim()
                  ? t('decks.page.noMatch.withQuery', { query: page.query.trim() })
                  : t('decks.page.noMatch.withoutQuery')
              }
              action={
                <Button variant="outline" size="lg" className={PRIMARY_ACTION_CLASS} onClick={page.resetFilters}>
                  {t('decks.page.noMatch.reset')}
                </Button>
              }
            />
          ) : page.view === 'list' ? (
            <DeckTable decks={page.visibleDecks} labels={labels} onEdit={page.setEditing} onDelete={page.setDeleting} />
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4">
              {page.visibleDecks.map((deck) => (
                <DeckCard
                  key={deck.id}
                  deck={deck}
                  labels={labels}
                  onEdit={page.setEditing}
                  onDelete={page.setDeleting}
                />
              ))}
            </div>
          )}
        </>
      )}

      <div className="min-[700px]:hidden">
        <CreateDeckDialog
          onCreated={page.reload}
          trigger={
            <Button
              size="icon"
              aria-label={t('decks.page.fab')}
              className="fixed right-4 bottom-22 z-25 size-14 rounded-[18px] shadow-lg shadow-primary/35"
            >
              <Plus className="size-6.5" aria-hidden="true" />
            </Button>
          }
        />
      </div>

      <DeckFormDialog
        open={Boolean(page.editing)}
        onOpenChange={(open) => !open && page.setEditing(null)}
        deck={page.editing}
        onSaved={page.reload}
      />
      <DeleteDeckDialog
        deck={page.deleting}
        onOpenChange={(open) => !open && page.setDeleting(null)}
        onConfirm={page.confirmDelete}
      />
    </div>
  )
}
