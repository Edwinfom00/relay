import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { Spinner } from "@/components/ui/spinner"
import { AVAILABLE_MAIL_PROVIDERS } from "@/modules/onboarding/constants/mail-providers"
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

  function describeProvider(delivered: MailProvider) {
    const name = providerName(delivered)
    const delivery = isPicked
      ? t("status.picked", { provider: name })
      : t(`status.delivered.${delivered}`, { domain })
    return AVAILABLE_MAIL_PROVIDERS.includes(delivered)
      ? delivery
      : `${delivery} ${t("status.unavailable")}`
  }

  if (provider) return describeProvider(provider)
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
