import { Trans, useTranslation } from 'react-i18next'

const FRONT = <span className="font-semibold text-primary" />
const BACK = <span className="font-semibold text-success" />

export function ImportGuide() {
  const { t } = useTranslation()

  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-card p-6 text-[13.5px]">
      <h2 className="text-[15.5px] font-semibold">{t('decks.import.guide.title')}</h2>
      <div className="flex flex-col gap-1.5">
        <strong>{t('decks.import.guide.text')}</strong>
        <p className="text-muted-foreground">
          <Trans i18nKey="decks.import.guide.textDescription" components={{ front: FRONT, back: BACK }} />
        </p>
        <pre className="overflow-x-auto rounded-lg border bg-secondary px-3 py-2 font-mono text-[13px]">
          <span className="text-primary">la ventana</span>;<span className="text-success">a janela</span>
          {'\n'}
          <span className="text-primary">madrugar</span>;<span className="text-success">acordar cedo</span>
        </pre>
      </div>
      <div className="flex flex-col gap-1.5">
        <strong>{t('decks.import.guide.csv')}</strong>
        <p className="text-muted-foreground">{t('decks.import.guide.csvDescription')}</p>
        <pre className="overflow-x-auto rounded-lg border bg-secondary px-3 py-2 font-mono text-[13px]">
          <span className="text-primary">Fêmur</span>,<span className="text-success">"Osso da coxa; o mais longo"</span>
        </pre>
      </div>
      <div className="flex flex-col gap-1.5">
        <strong>{t('decks.import.guide.tsv')}</strong>
        <p className="text-muted-foreground">{t('decks.import.guide.tsvDescription')}</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <strong>{t('decks.import.guide.tips')}</strong>
        <p className="text-muted-foreground">{t('decks.import.guide.tipsDescription')}</p>
      </div>
    </section>
  )
}
