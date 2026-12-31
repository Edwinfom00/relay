import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"

export function OnboardingSkeleton() {
  const t = useTranslations("common")

  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-7 w-1/2 rounded-md" />
      <Skeleton className="h-5 w-2/3 rounded-md" />
      <Skeleton className="h-24 rounded-md" />
    </div>
  )
}
