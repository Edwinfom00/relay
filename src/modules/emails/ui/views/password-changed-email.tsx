import { formatEmailDate } from "@/lib/i18n/format-email-date"
import { createEmailTranslator } from "@/lib/i18n/translator"
import type { PasswordChangedEmailProps } from "@/modules/emails/@types"
import { MASCOT_ARTWORK } from "@/modules/emails/constants"
import { DetailCard } from "@/modules/emails/ui/components/detail-card"
import { EmailBlock } from "@/modules/emails/ui/components/email-block"
import { EmailButton } from "@/modules/emails/ui/components/email-button"
import { EmailMessage } from "@/modules/emails/ui/components/email-message"
import { EmailNote } from "@/modules/emails/ui/components/email-note"
import { EmailShell } from "@/modules/emails/ui/components/email-shell"

export default function PasswordChangedEmail({
  locale,
  email,
  changedAt,
  signInUrl,
}: PasswordChangedEmailProps) {
  const t = createEmailTranslator(locale)

  return (
    <EmailShell
      locale={locale}
      preview={t("passwordChanged.preview")}
      topic={t("shared.topics.security")}
      reason={t("shared.securityReason", { email })}
    >
      <EmailBlock artwork={MASCOT_ARTWORK.password}>
        <EmailMessage
          title={t("passwordChanged.title")}
          description={t("passwordChanged.description")}
        />
        <DetailCard
          items={[
            { label: t("shared.account"), value: email },
            {
              label: t("shared.time"),
              value: formatEmailDate(changedAt, locale),
            },
          ]}
        />
        <EmailNote>{t("passwordChanged.warning")}</EmailNote>
        <EmailButton href={signInUrl}>{t("shared.openRelay")}</EmailButton>
      </EmailBlock>
    </EmailShell>
  )
}

PasswordChangedEmail.PreviewProps = {
  locale: "en",
  email: "ada@example.com",
  changedAt: new Date("2026-12-31T09:30:00Z"),
  signInUrl: "http://localhost:3000/sign-in",
} satisfies PasswordChangedEmailProps
