import { useTranslations } from "next-intl"
import { Logo } from "@/components/shared/logo"
import { cn } from "@/lib/utils"
import type { ImportStatus } from "@/modules/onboarding/@types"
import {
  SORTING_LINES,
  STOPPED_STATUSES,
} from "@/modules/onboarding/constants/sorting-line"
import { RollingCounter } from "@/modules/onboarding/ui/components/rolling-counter"

type SortingMachineProps = {
  status: ImportStatus
  copied: number
  total: number
}

export function SortingMachine({ status, copied, total }: SortingMachineProps) {
  const t = useTranslations("onboarding.synchronization.line")
  const isStopped = STOPPED_STATUSES.includes(status)

  return (
    <div className="relative z-10 flex h-full w-[clamp(11.5rem,25vw,23rem)] shrink-0 flex-col items-center justify-between gap-2 rounded-t-md bg-primary px-3 pt-4 pb-3 text-primary-foreground sm:pt-5 sm:pb-4">
      <div className="flex w-full items-center justify-between gap-2 sm:px-3">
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
      <RollingCounter value={copied} highest={total} />
      <p className="text-center text-sm text-balance text-primary-foreground/75">
        {total > 0 ? t("count", { copied, total }) : t("uncounted")}
      </p>
    </div>
  )
}
