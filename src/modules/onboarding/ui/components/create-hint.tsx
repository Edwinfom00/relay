import { CheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Spinner } from "@/components/ui/spinner"
import type { useWorkspaceAddress } from "@/modules/onboarding/hooks/use-workspace-address"

type CreateHintProps = {
  address: string
  isTakenReported: boolean
  availability: ReturnType<typeof useWorkspaceAddress>
  onUseAddress: (address: string) => void
}

export function CreateHint({
  address,
  isTakenReported,
  availability,
  onUseAddress,
}: CreateHintProps) {
  const t = useTranslations("onboarding.workspace.addressStatus")

  if (availability.status === "idle") return t("idle")

  if (availability.status === "checking") {
    return (
      <span className="inline-flex items-center gap-2">
        <Spinner aria-hidden="true" />
        {t("checking")}
      </span>
    )
  }

  if (availability.status === "available") {
    return (
      <span className="inline-flex items-center gap-2">
        <CheckIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-secondary motion-safe:animate-in motion-safe:zoom-in-0"
        />
        {t("available", { address })}
      </span>
    )
  }

  const { suggestion } = availability
  return (
    <>
      {!isTakenReported && (
        <span className="text-destructive">{t("taken", { address })} </span>
      )}
      {suggestion && (
        <button
          type="button"
          onClick={() => onUseAddress(suggestion)}
          className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("suggest", { address: suggestion })}
        </button>
      )}
    </>
  )
}
