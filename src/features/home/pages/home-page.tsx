import { useSession } from '@/features/auth'
import { FeaturesGrid } from '../components/features-grid'
import { FinalCta } from '../components/final-cta'
import { HomeFooter } from '../components/home-footer'
import { HomeHeader } from '../components/home-header'
import { HomeHero } from '../components/home-hero'
import { HowItWorks } from '../components/how-it-works'
import { MethodSection } from '../components/method-section'

export function HomePage() {
  const { status } = useSession()
  const authenticated = status === 'authenticated'

  return (
    <div className="min-h-svh bg-background text-foreground">
      <HomeHeader authenticated={authenticated} />
      <main>
        <HomeHero authenticated={authenticated} />
        <HowItWorks />
        <FeaturesGrid />
        <MethodSection />
        <FinalCta authenticated={authenticated} />
      </main>
      <HomeFooter />
    </div>
  )
}
