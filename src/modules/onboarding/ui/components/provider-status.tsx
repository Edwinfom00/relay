import { useTranslations } from "next-intl"
import { Spinner } from "@/components/ui/spinner"
import type { useChooseProvider } from "@/modules/onboarding/hooks/use-choose-provider"

type ProviderStatusProps = Pick<
  ReturnType<typeof useChooseProvider>,
  "domain" | "provider" | "isPicked" | "recognition"
>

export function ProviderStatus({
  domain,
  provider,
  isPicked,
  recognition,
}: ProviderStatusProps) {
  const t = useTranslations("onboarding.provider")
  const providerName = useTranslations("common.mailProviders")

  if (provider) {
    return isPicked
      ? t("status.picked", { provider: providerName(provider) })
      : t(`status.delivered.${provider}`, { domain })
  }
  if (recognition.status === "checking") {
    return (
      <span className="inline-flex items-center gap-2">
        <Spinner aria-hidden="true" />
        {t("status.checking")}
      </span>
    )
  }
  if (recognition.status === "no-mail") return t("status.noMail", { domain })
  if (recognition.status === "unknown") return t("status.unknown")
  return t("status.idle")
}
