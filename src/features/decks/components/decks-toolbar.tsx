import { LayoutGrid, List, Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { DecksView, useDecksPage } from '../hooks/use-decks-page'
import { DECK_SORTS, type DeckSort } from '../lib/deck-list'

type DecksToolbarProps = Pick<
  ReturnType<typeof useDecksPage>,
  'query' | 'setQuery' | 'sort' | 'setSort' | 'view' | 'setView' | 'isDesktop'
>

export function DecksToolbar({ query, setQuery, sort, setSort, view, setView, isDesktop }: DecksToolbarProps) {
  const { t } = useTranslation()

  return (
    <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
      <InputGroup className="h-11 flex-[1_1_100%] rounded-[10px] bg-card min-[700px]:flex-[1_1_280px] [&_input]:text-[15px] md:[&_input]:text-[15px]">
        <InputGroupAddon className="pl-3.5">
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label={t('decks.page.search')}
          placeholder={t('decks.page.searchPlaceholder')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="[&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-sm" aria-label={t('decks.page.clearSearch')} onClick={() => setQuery('')}>
              <X aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

      <Select value={sort} onValueChange={(value) => setSort(value as DeckSort)}>
        <SelectTrigger
          aria-label={t('decks.page.sortLabel')}
          className="h-11! flex-[1_1_auto] rounded-[10px] bg-card px-3.5 text-[14.5px] min-[700px]:w-72 min-[700px]:flex-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          {DECK_SORTS.map((option) => (
            <SelectItem key={option} value={option}>
              {t(`decks.page.sort.${option}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isDesktop && (
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(value) => value && setView(value as DecksView)}
          aria-label={t('decks.page.view')}
          className="rounded-xl bg-muted p-1"
        >
          <ToggleGroupItem
            value="grid"
            aria-label={t('decks.page.grid')}
            className="size-9 data-[state=on]:bg-card data-[state=on]:shadow-xs"
          >
            <LayoutGrid aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="list"
            aria-label={t('decks.page.list')}
            className="size-9 data-[state=on]:bg-card data-[state=on]:shadow-xs"
          >
            <List aria-hidden="true" />
          </ToggleGroupItem>
        </ToggleGroup>
      )}
    </div>
  )
}
