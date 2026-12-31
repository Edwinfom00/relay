import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"

const DEFAULT_FIELD_COUNT = 2

type AuthFormSkeletonProps = {
  fieldCount?: number
  hasProviders?: boolean
}

export function AuthFormSkeleton({
  fieldCount = DEFAULT_FIELD_COUNT,
  hasProviders = true,
}: AuthFormSkeletonProps) {
  const t = useTranslations("common")

  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-24 w-23 rounded-md" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-3/4 rounded-md" />
        <Skeleton className="h-5 w-full rounded-md" />
      </div>
      {hasProviders && (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-10 rounded-md" />
          <Skeleton className="h-10 rounded-md" />
        </div>
      )}
      {Array.from({ length: fieldCount }, (_, index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24 rounded-md" />
          <Skeleton className="h-10 rounded-md" />
        </div>
      ))}
      <Skeleton className="h-10 rounded-md" />
    </div>
  )
}
