import { useTranslations } from "next-intl"
import {
  MAIL_PROVIDERS,
  MailProviderIcon,
} from "@/components/shared/mail-provider-icon"

export function MailboxList() {
  const t = useTranslations()

  return (
    <section aria-labelledby="mailbox-list-title" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="mailbox-list-title" className="site-heading">
          {t("onboarding.nextTitle")}
        </h2>
        <p className="site-body text-muted-foreground">
          {t("onboarding.nextDescription")}
        </p>
      </div>
      <ul className="flex flex-col divide-y rounded-md border">
        {MAIL_PROVIDERS.map((provider) => (
          <li key={provider} className="flex items-center gap-3 px-4 py-3">
            <MailProviderIcon provider={provider} className="size-5" />
            <span className="text-sm font-medium">
              {t(`common.mailProviders.${provider}`)}
            </span>
            <span className="ml-auto text-sm text-muted-foreground">
              {t("onboarding.comingSoon")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
