import type { ReactNode } from 'react'
import { AppPreferences } from '@/components/app-preferences'
import { BrandLogo } from '@/components/brand-logo'
import { AuthShowcase } from './auth-showcase'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh bg-card text-card-foreground min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <AuthShowcase className="hidden min-[1100px]:flex" />
      <main className="relative flex justify-center overflow-y-auto px-5 pt-7 pb-10 min-[700px]:px-6 min-[700px]:py-12 min-[1100px]:items-center">
        <AppPreferences className="absolute top-4 right-4" />
        <div className="flex w-full max-w-[410px] flex-col gap-5.5">
          <BrandLogo showName={false} className="min-[1100px]:hidden" />
          {children}
        </div>
      </main>
    </div>
  )
}
