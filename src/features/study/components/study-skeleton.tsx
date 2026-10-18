import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

export function StudySkeleton() {
  const { t } = useTranslation()

  return (
    <div
      aria-busy="true"
      aria-label={t('study.loading')}
      className="flex h-svh flex-col bg-background px-3 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] min-[700px]:px-5 min-[700px]:pt-4"
    >
      <div className="flex items-center gap-2">
        <Skeleton className="size-11 rounded-lg" />
        <div className="flex flex-1 flex-col items-center gap-1.5">
          <Skeleton className="h-4.5 w-56 max-w-[60%] rounded-md" />
          <Skeleton className="h-3.5 w-28 rounded-md" />
        </div>
        <Skeleton className="size-11 rounded-lg" />
      </div>
      <Skeleton className="mt-3 h-1 w-full rounded-full" />
      <div className="mx-auto flex w-full max-w-180 flex-1 flex-col gap-4 px-1 py-6 min-[700px]:justify-center">
        <div className="flex justify-center gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-6 w-16 rounded-full" />
          ))}
        </div>
        <Skeleton className="min-h-72 flex-1 rounded-[20px] min-[700px]:h-100 min-[700px]:flex-none" />
        <div className="grid grid-cols-2 gap-2.5 min-[700px]:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-17 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
