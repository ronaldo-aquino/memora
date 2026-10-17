import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

export function DashboardSkeleton() {
  const { t } = useTranslation()

  return (
    <div aria-busy="true" aria-label={t('dashboard.loading')} className="flex flex-col gap-4">
      <Skeleton className="h-47.5 rounded-[20px]" />
      <div className="grid grid-cols-2 gap-3 min-[1100px]:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-26 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 min-[1100px]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Skeleton className="h-75 rounded-2xl" />
        <Skeleton className="h-75 rounded-2xl" />
      </div>
    </div>
  )
}
