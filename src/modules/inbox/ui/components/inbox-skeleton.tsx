import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"
import { InboxFrame } from "@/modules/inbox/ui/components/inbox-frame"

const ROWS = Array.from({ length: 10 }, (_, row) => row)

export function InboxSkeleton() {
  const t = useTranslations("common")

  return (
    <InboxFrame>
      <div role="status" className="flex flex-col gap-3 px-4 py-6 sm:px-6">
        <span className="sr-only">{t("loading")}</span>
        <Skeleton className="mb-3 h-7 w-32 rounded-md" />
        {ROWS.map((row) => (
          <Skeleton key={row} className="h-9 rounded-md" />
        ))}
      </div>
    </InboxFrame>
  )
}
