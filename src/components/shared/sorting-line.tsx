import { useTranslations } from "next-intl"
import { SORTING_LINES, type LineState } from "@/lib/sorting-line"
import { cn } from "@/lib/utils"
import { BeltLetters } from "@/components/shared/belt-letters"
import { SortingMachine } from "@/components/shared/sorting-machine"

type SortingLineProps = {
  state: LineState
  isCompact?: boolean
  progress?: { label: string; percent: number; summary: string }
}

export function SortingLine({
  state,
  isCompact = false,
  progress,
}: SortingLineProps) {
  const t = useTranslations("common.sortingLine")
  const providerName = useTranslations("common.mailProviders")
  const { status, provider, address, name, copiedMessages, totalMessages } =
    state
  const { isMoving, incoming, outgoing } = SORTING_LINES[status]
  const isCounted = !!progress || totalMessages > 0
  const copied = Math.min(copiedMessages, totalMessages)
  const copiedPercent =
    totalMessages > 0 ? (copied / totalMessages) * 100 : 0
  const percent = progress?.percent ?? copiedPercent

  return (
    <div className={cn(
        "flex shrink-0 flex-col overflow-hidden",
        isCompact
          ? "h-72 [--letter:8.5rem]"
          : "h-[clamp(18rem,42svh,30rem)] [--letter:clamp(7rem,min(19vw,42svh-9rem),21rem)]"
      )}>
      <div className="relative flex min-h-0 flex-1 items-end">
        <BeltLetters
          side="incoming"
          kind={incoming}
          provider={provider}
          isMoving={isMoving}
        />
        <SortingMachine
          status={status}
          copied={copied}
          total={totalMessages}
          isCompact={isCompact}
          summary={progress?.summary}
        />
        <BeltLetters
          side="outgoing"
          kind={outgoing}
          provider={provider}
          isMoving={isMoving}
        />
      </div>
      <div
        role="progressbar"
        aria-label={progress?.label ?? t("progressLabel")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isCounted ? Math.round(percent) : undefined}
        className="relative z-10 h-1.5 shrink-0 bg-muted-foreground/40"
      >
        <div
          className="h-full origin-left bg-secondary transition-[scale] duration-1200 ease-out motion-reduce:transition-none"
          style={{ scale: `${percent / 100} 1` }}
        />
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-6 bg-primary px-5 py-5 text-primary-foreground sm:px-8">
        <dl className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-base font-medium">
            {t("from", { provider: providerName(provider) })}
          </dt>
          <dd className="truncate text-sm text-primary-foreground/75">
            {address}
          </dd>
        </dl>
        <dl className="flex min-w-0 flex-col gap-0.5 text-right">
          <dt className="text-base font-medium">{t("into")}</dt>
          <dd className="truncate text-sm text-primary-foreground/75">
            {name}
          </dd>
        </dl>
      </div>
    </div>
  )
}
