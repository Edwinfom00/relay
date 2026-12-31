import { useTranslations } from "next-intl"
import type { ImportState } from "@/modules/onboarding/@types"
import { SORTING_LINES } from "@/modules/onboarding/constants/sorting-line"
import { BeltLetters } from "@/modules/onboarding/ui/components/belt-letters"
import { SortingMachine } from "@/modules/onboarding/ui/components/sorting-machine"

type SortingLineProps = {
  state: ImportState
}

export function SortingLine({ state }: SortingLineProps) {
  const t = useTranslations("onboarding.synchronization.line")
  const providerName = useTranslations("common.mailProviders")
  const { status, provider, address, name, copiedMessages, totalMessages } =
    state
  const { isMoving, incoming, outgoing } = SORTING_LINES[status]
  const isCounted = totalMessages > 0
  const copied = Math.min(copiedMessages, totalMessages)
  const percent = isCounted ? (copied / totalMessages) * 100 : 0

  return (
    <div className="flex h-[clamp(18rem,42svh,30rem)] shrink-0 flex-col overflow-hidden [--letter:clamp(7rem,min(19vw,42svh-9rem),21rem)]">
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
        aria-label={t("progressLabel")}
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
          <dt className="site-body font-medium">
            {t("from", { provider: providerName(provider) })}
          </dt>
          <dd className="truncate text-sm text-primary-foreground/75">
            {address}
          </dd>
        </dl>
        <dl className="flex min-w-0 flex-col gap-0.5 text-right">
          <dt className="site-body font-medium">{t("into")}</dt>
          <dd className="truncate text-sm text-primary-foreground/75">
            {name}
          </dd>
        </dl>
      </div>
    </div>
  )
}
