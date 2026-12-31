import { CheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Spinner } from "@/components/ui/spinner"
import type { useCreateWorkspace } from "@/modules/shell/hooks/use-create-workspace"

type AddressStatusProps = Pick<
  ReturnType<typeof useCreateWorkspace>,
  "address" | "availability" | "changeAddress"
>

export function AddressStatus({
  address,
  availability,
  changeAddress,
}: AddressStatusProps) {
  const t = useTranslations("onboarding.workspace.addressStatus")

  if (availability.status === "idle") return t("idle")
  if (availability.status === "checking") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <Spinner aria-hidden="true" className="size-3" />
        {t("checking")}
      </span>
    )
  }
  if (availability.status === "available") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <CheckIcon
          aria-hidden="true"
          className="size-3.5 shrink-0 text-secondary motion-safe:animate-in motion-safe:zoom-in-0"
        />
        {t("available", { address })}
      </span>
    )
  }

  const { suggestion } = availability
  return (
    <>
      <span className="text-destructive">{t("taken", { address })}</span>
      {suggestion && (
        <button
          type="button"
          onClick={() => changeAddress(suggestion)}
          className="ml-1 rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("suggest", { address: suggestion })}
        </button>
      )}
    </>
  )
}
