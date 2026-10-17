import { ChevronLeft, Pencil, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROUTES, studyDeckRoute } from '@/config/routes'
import { useLanguage } from '@/i18n/use-language'
import { formatNumber } from '@/lib/format'
import type { Deck } from '../../api/decks-repository'
import { DeckSwatch } from '../deck-swatch'

type DeckEditorHeaderProps = {
  deck: Deck
  onEditDetails: () => void
}

const ACTION_CLASS = 'h-11 rounded-[10px] px-4.5 text-[14.5px] font-semibold max-[699px]:flex-1'

export function DeckEditorHeader({ deck, onEditDetails }: DeckEditorHeaderProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const meta = [
    t('decks.editor.meta.cards', { count: deck.cardCount, value: formatNumber(deck.cardCount, language) }),
    deck.dueCount ? t('decks.editor.meta.due', { count: deck.dueCount }) : t('decks.editor.meta.nothingDue'),
    t('decks.editor.meta.mastery', { percent: deck.mastery }),
  ].join(' · ')

  return (
    <div className="mb-5 flex flex-col gap-3">
      <Button asChild variant="ghost" size="sm" className="-ml-2.5 self-start text-[14.5px] max-[699px]:hidden">
        <Link to={ROUTES.decks}>
          <ChevronLeft aria-hidden="true" />
          {t('decks.editor.backToDecks')}
        </Link>
      </Button>
      <div className="flex flex-wrap items-center gap-4">
        <DeckSwatch title={deck.title} color={deck.color} className="size-13 rounded-[14px] text-lg" />
        <div className="min-w-0 flex-1">
          <h1 className="font-heading text-[26px] leading-tight font-semibold tracking-tight min-[700px]:text-3xl">
            {deck.title}
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground">{meta}</p>
        </div>
        <div className="flex w-full gap-2.5 min-[700px]:w-auto">
          <Button variant="outline" size="lg" className={ACTION_CLASS} onClick={onEditDetails}>
            <Pencil aria-hidden="true" />
            {t('decks.editor.editDetails')}
          </Button>
          {deck.cardCount > 0 ? (
            <Button asChild size="lg" className={ACTION_CLASS}>
              <Link to={studyDeckRoute(deck.id)}>
                <Play aria-hidden="true" />
                {t('decks.editor.studyNow')}
              </Link>
            </Button>
          ) : (
            <Button size="lg" className={ACTION_CLASS} disabled>
              <Play aria-hidden="true" />
              {t('decks.editor.studyNow')}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
