import { useTranslations } from "next-intl"
import { Logo } from "@/components/shared/logo"
import { cn } from "@/lib/utils"
import {
  SORTING_LINES,
  STOPPED_STATUSES,
  type LineStatus,
} from "@/lib/sorting-line"
import { RollingCounter } from "@/components/shared/rolling-counter"

type SortingMachineProps = {
  status: LineStatus
  copied: number
  total: number
  isCompact: boolean
  summary?: string
}

export function SortingMachine({
  status,
  copied,
  total,
  isCompact,
  summary,
}: SortingMachineProps) {
  const t = useTranslations("common.sortingLine")
  const isStopped = STOPPED_STATUSES.includes(status)

  return (
    <div className={cn(
        "relative z-10 flex h-full shrink-0 flex-col items-center justify-between gap-2 rounded-t-md bg-primary px-3 pt-4 pb-3 text-primary-foreground",
        isCompact ? "w-60" : "w-[clamp(11.5rem,25vw,23rem)] sm:pt-5 sm:pb-4"
      )}>
      <div className={cn(
          "flex w-full items-center justify-between gap-2",
          !isCompact && "sm:px-3"
        )}>
        <Logo size={24} />
        <span className="flex items-center gap-2 text-sm">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full",
              isStopped ? "bg-destructive" : "bg-secondary",
              SORTING_LINES[status].isMoving && "motion-safe:animate-pulse"
            )}
          />
          {t(`machine.${status}`)}
        </span>
      </div>
      <RollingCounter
        value={copied}
        highest={total}
        isCompact={isCompact}
      />
      <p
        className={cn(
          "text-center text-primary-foreground/75",
          isCompact ? "text-xs whitespace-nowrap" : "text-sm text-balance"
        )}
      >
        {summary ??
          (total > 0 ? t("count", { copied, total }) : t("uncounted"))}
      </p>
    </div>
  )
}
