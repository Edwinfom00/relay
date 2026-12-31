import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import {
  SIDEBAR_WIDTH,
  SIDEBAR_WIDTH_ICON,
} from "@/modules/shell/constants"

type ShellSkeletonProps = {
  isOpen: boolean
}

const ROW_WIDTHS = ["w-14", "w-16", "w-14", "w-10", "w-16", "w-12", "w-8"]

export function ShellSkeleton({ isOpen }: ShellSkeletonProps) {
  const t = useTranslations("common")

  return (
    <div role="status" className="flex min-h-svh flex-1">
      <span className="sr-only">{t("loading")}</span>
      <div
        className={cn(
          "sidebar-ink hidden shrink-0 flex-col gap-3 bg-sidebar p-3 md:flex",
          !isOpen && "items-center"
        )}
        style={{ width: isOpen ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_ICON }}
      >
        <Skeleton className="size-9" />
        <Skeleton className={cn("h-12", !isOpen && "size-9")} />
        <Skeleton className={cn("h-9", !isOpen && "w-9")} />
        <div className="flex flex-1 flex-col gap-0.5 pt-6">
          {ROW_WIDTHS.map((width, row) => (
            <div key={row} className="flex h-9 items-center gap-3 px-2.5">
              <Skeleton className="size-4" />
              {isOpen && <Skeleton className={cn("h-3", width)} />}
            </div>
          ))}
        </div>
        <Skeleton className={cn("h-12", !isOpen && "size-9")} />
      </div>
    </div>
  )
}
