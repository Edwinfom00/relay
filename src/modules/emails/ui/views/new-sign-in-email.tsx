import { formatEmailDate } from "@/lib/i18n/format-email-date"
import { createEmailTranslator } from "@/lib/i18n/translator"
import type { NewSignInEmailProps } from "@/modules/emails/@types"
import { MASCOT_ARTWORK } from "@/modules/emails/constants"
import { DetailCard } from "@/modules/emails/ui/components/detail-card"
import { EmailBlock } from "@/modules/emails/ui/components/email-block"
import { EmailButton } from "@/modules/emails/ui/components/email-button"
import { EmailMessage } from "@/modules/emails/ui/components/email-message"
import { EmailNote } from "@/modules/emails/ui/components/email-note"
import { EmailShell } from "@/modules/emails/ui/components/email-shell"

export default function NewSignInEmail({
  locale,
  email,
  device,
  ipAddress,
  signedInAt,
  signInUrl,
}: NewSignInEmailProps) {
  const t = createEmailTranslator(locale)

  return (
    <EmailShell
      locale={locale}
      preview={t("newSignIn.preview")}
      topic={t("shared.topics.security")}
      reason={t("shared.securityReason", { email })}
    >
      <EmailBlock artwork={MASCOT_ARTWORK.signIn}>
        <EmailMessage
          title={t("newSignIn.title")}
          description={t("newSignIn.description")}
        />
        <DetailCard
          items={[
            { label: t("shared.account"), value: email },
            {
              label: t("newSignIn.device"),
              value: device
                ? t("newSignIn.deviceValue", device)
                : t("newSignIn.unknown"),
            },
            {
              label: t("newSignIn.ipAddress"),
              value: ipAddress || t("newSignIn.unknown"),
            },
            {
              label: t("shared.time"),
              value: formatEmailDate(signedInAt, locale),
            },
          ]}
        />
        <EmailNote>{t("newSignIn.warning")}</EmailNote>
        <EmailButton href={signInUrl}>{t("shared.openRelay")}</EmailButton>
      </EmailBlock>
    </EmailShell>
  )
}

NewSignInEmail.PreviewProps = {
  locale: "en",
  email: "ada@example.com",
  device: { browser: "Chrome", system: "Windows" },
  ipAddress: "203.0.113.24",
  signedInAt: new Date("2026-12-31T09:30:00Z"),
  signInUrl: "http://localhost:3000/sign-in",
} satisfies NewSignInEmailProps
