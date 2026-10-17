import type { ReactNode } from 'react'
import { AppPreferences } from '@/components/app-preferences'
import { BrandLogo } from '@/components/brand-logo'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'

type StatusPageProps = {
  title: string
  description: string
  action?: ReactNode
}

export function StatusPage({ title, description, action }: StatusPageProps) {
  return (
    <main className="relative flex min-h-svh items-center justify-center bg-background px-4 py-16 text-foreground">
      <AppPreferences className="absolute top-4 right-4" />
      <Card className="w-full max-w-md">
        <CardHeader className="gap-3">
          <BrandLogo />
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
        {action && <CardContent>{action}</CardContent>}
      </Card>
    </main>
  )
}
