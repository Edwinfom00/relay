import { useTranslations } from "next-intl"
import { Spinner } from "@/components/ui/spinner"
import type { useConnectMailbox } from "@/modules/shell/hooks/use-connect-mailbox"

type ProviderHintProps = Pick<
  ReturnType<typeof useConnectMailbox>,
  "domain" | "provider" | "recognition"
> & {
  canCopy: boolean
}

export function ProviderHint({
  domain,
  provider,
  recognition,
  canCopy,
}: ProviderHintProps) {
  const t = useTranslations("shell.setup.connect.status")
  const tStatus = useTranslations("onboarding.provider.status")
  const providerName = useTranslations("common.mailProviders")

  if (provider && !canCopy) {
    return t("waiting", { provider: providerName(provider) })
  }
  if (provider) {
    return recognition.status === "found" && recognition.provider === provider
      ? tStatus(`delivered.${provider}`, { domain })
      : tStatus("picked", { provider: providerName(provider) })
  }
  if (recognition.status === "checking") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <Spinner aria-hidden="true" className="size-3" />
        {tStatus("checking")}
      </span>
    )
  }
  if (recognition.status === "no-mail") return tStatus("noMail", { domain })
  return recognition.status === "unknown" ? tStatus("unknown") : t("idle")
}
