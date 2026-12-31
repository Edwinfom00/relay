import Link from "next/link"
import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { AccessStage } from "@/modules/onboarding/ui/components/access-stage"
import { SentenceAddress } from "@/modules/onboarding/ui/components/sentence-address"

type ConnectedAccessProps = {
  address: string
  provider: MailProvider
  requestedAddress: string
}

export function ConnectedAccess({
  address,
  provider,
  requestedAddress,
}: ConnectedAccessProps) {
  const t = useTranslations("onboarding.permission.connected")

  return (
    <AccessStage title={t("title")} provider={provider} couplingState="joined">
      <p className="site-title max-w-full text-center motion-safe:animate-in motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-8">
        <SentenceAddress address={address} /> {t("sentenceAfter")}
      </p>
      <p
        role="status"
        className="site-body max-w-xl text-center text-pretty wrap-anywhere text-muted-foreground"
      >
        {address === requestedAddress
          ? t("hint")
          : t("otherAccount", { address: requestedAddress })}
      </p>
      <div className="flex w-full max-w-80 flex-wrap justify-center gap-2 pt-2">
        <Link
          href={ONBOARDING_ROUTES.provider}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-md px-5"
          )}
        >
          {t("change")}
        </Link>
        <Link
          href={ONBOARDING_ROUTES.import}
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "h-10 flex-1 rounded-md"
          )}
        >
          {t("submit")}
        </Link>
      </div>
    </AccessStage>
  )
}
