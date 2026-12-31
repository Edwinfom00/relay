import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { InboxFrame } from "./inbox-frame"
import {
  LIST_PANEL_CLASS_NAME,
  MailPanel,
  READING_PANEL_CLASS_NAME,
} from "./mail-panel"

const ROWS = Array.from({ length: 9 }, (_, row) => row)

export function InboxSkeleton() {
  const t = useTranslations("common")

  return (
    <InboxFrame>
      <MailPanel role="status" className={LIST_PANEL_CLASS_NAME}>
        <span className="sr-only">{t("loading")}</span>
        <div className="flex h-14 shrink-0 items-center border-b px-4">
          <Skeleton className="h-5 w-24 rounded-md" />
        </div>
        <div className="flex flex-col gap-3 p-4">
          <Skeleton className="h-10 rounded-md" />
          <Skeleton className="h-9 rounded-md" />
        </div>
        <div className="flex flex-col gap-0.5 px-1.5 pt-6">
          {ROWS.map((row) => (
            <div key={row} className="flex items-center gap-3 px-2.5 py-2.5">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-2/5 rounded-md" />
                <Skeleton className="h-3 w-4/5 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </MailPanel>
      <MailPanel className={cn(READING_PANEL_CLASS_NAME, "max-lg:hidden")} />
    </InboxFrame>
  )
}
