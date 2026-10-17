import { useTranslation } from 'react-i18next'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

type ConfigErrorProps = {
  error: unknown
}

export function ConfigError({ error }: ConfigErrorProps) {
  const { t } = useTranslation()
  const details = error instanceof Error ? error.message : String(error)

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 text-foreground">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle role="heading" aria-level={1}>
            {t('configError.title')}
          </CardTitle>
          <CardDescription>{t('configError.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap text-muted-foreground">
            {details}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
