import { useTranslations } from "next-intl"
import {
  MailProviderIcon,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"

type DrawerFrontProps = {
  name: string
  address: string
  provider: MailProvider
  importsOlderMail: boolean
}

export function DrawerFront({
  name,
  address,
  provider,
  importsOlderMail,
}: DrawerFrontProps) {
  const t = useTranslations("onboarding.import.drawer")

  return (
    <div className="relative grid shrink-0 grid-cols-2 items-center gap-x-6 gap-y-5 bg-primary px-5 py-6 text-primary-foreground sm:grid-cols-[1fr_minmax(0,22rem)_1fr] sm:px-8">
      <div
        aria-hidden="true"
        className="flex min-w-0 items-center gap-3 rounded-md border border-black/20 bg-white p-3 text-black max-sm:order-first max-sm:col-span-2 sm:order-2"
      >
        <span className="flex size-10 shrink-0 items-center justify-center">
          <MailProviderIcon
            provider={provider}
            className="size-7 text-black"
          />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="site-heading truncate">
            {name.trim() || t("unnamed")}
          </span>
          <span className="truncate text-sm text-black/70">{address}</span>
        </span>
      </div>
      <dl className="flex min-w-0 flex-col gap-0.5 sm:order-1">
        <dt className="site-body font-medium">{t("older")}</dt>
        <dd
          key={String(importsOlderMail)}
          className="text-sm text-pretty text-primary-foreground/75 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
        >
          {importsOlderMail ? t("olderIncluded") : t(`olderStays.${provider}`)}
        </dd>
      </dl>
      <dl className="flex min-w-0 flex-col gap-0.5 text-right sm:order-3">
        <dt className="site-body font-medium">{t("recent")}</dt>
        <dd className="text-sm text-pretty text-primary-foreground/75">
          {t("recentIncluded")}
        </dd>
      </dl>
    </div>
  )
}
