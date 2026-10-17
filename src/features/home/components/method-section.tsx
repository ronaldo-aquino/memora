import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { HomeSection } from './home-section'

const POINTS = ['short', 'longer', 'hard'] as const

export function MethodSection() {
  const { t } = useTranslation()

  return (
    <HomeSection id="metodo" eyebrow={t('home.method.eyebrow')} title={t('home.method.title')}>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <p className="text-lg text-pretty text-muted-foreground">{t('home.method.description')}</p>
          <ul className="flex flex-col gap-3">
            {POINTS.map((key) => (
              <li key={key} className="flex items-start gap-3 text-[15.5px]">
                <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                {t(`home.method.points.${key}`)}
              </li>
            ))}
          </ul>
        </div>
        <figure className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
          <svg viewBox="0 0 400 220" className="w-full" aria-hidden="true">
            <line x1="20" y1="200" x2="390" y2="200" className="stroke-border" strokeWidth="1.5" />
            <line x1="20" y1="20" x2="20" y2="200" className="stroke-border" strokeWidth="1.5" />
            <path
              d="M20 30 C60 150 150 185 385 195"
              className="fill-none stroke-muted-foreground/50"
              strokeWidth="2.5"
              strokeDasharray="6 6"
            />
            <path
              d="M20 30 C45 110 70 140 100 150 L100 30 C140 85 170 102 200 110 L200 30 C250 58 300 68 385 74"
              className="fill-none stroke-primary"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {[100, 200].map((x) => (
              <circle key={x} cx={x} cy="30" r="6" className="fill-primary stroke-card" strokeWidth="3" />
            ))}
          </svg>
          <figcaption className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="h-[3px] w-5 rounded-full bg-primary" />
              {t('home.method.legend.withReviews')}
            </span>
            <span className="flex items-center gap-2">
              <span className="w-5 border-t-2 border-dashed border-muted-foreground/50" />
              {t('home.method.legend.withoutReviews')}
            </span>
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-primary" />
              {t('home.method.legend.review')}
            </span>
          </figcaption>
        </figure>
      </div>
    </HomeSection>
  )
}
