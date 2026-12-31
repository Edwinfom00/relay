import { useTranslations } from "next-intl"
import {
  YAHOO_SECURITY_URL,
  type PasswordMailProvider,
} from "@/modules/onboarding/constants/mail-access"

type PasswordHintProps = {
  provider: PasswordMailProvider
}

export function PasswordHint({ provider }: PasswordHintProps) {
  const t = useTranslations("onboarding.permission")

  if (provider === "imap") return t("imapHint")

  return (
    <>
      {t("yahooHint")}{" "}
      <a
        href={YAHOO_SECURITY_URL}
        target="_blank"
        rel="noreferrer"
        className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {t("yahooLink")}
      </a>
    </>
  )
}
