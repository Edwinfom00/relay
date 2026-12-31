import { Link } from "react-email"
import { createEmailTranslator } from "@/lib/i18n/translator"
import type { ResetPasswordEmailProps } from "@/modules/emails/@types"
import { EMAIL_COLORS, MASCOT_ARTWORK } from "@/modules/emails/constants"
import { EmailBlock } from "@/modules/emails/ui/components/email-block"
import { EmailButton } from "@/modules/emails/ui/components/email-button"
import { EmailMessage } from "@/modules/emails/ui/components/email-message"
import { EmailNote } from "@/modules/emails/ui/components/email-note"
import { EmailShell } from "@/modules/emails/ui/components/email-shell"

export default function ResetPasswordEmail({
  locale,
  email,
  resetUrl,
  expiresInMinutes,
}: ResetPasswordEmailProps) {
  const t = createEmailTranslator(locale)

  return (
    <EmailShell
      locale={locale}
      preview={t("resetPassword.preview", { minutes: expiresInMinutes })}
      topic={t("shared.topics.security")}
      reason={t("shared.requestReason", { email })}
    >
      <EmailBlock artwork={MASCOT_ARTWORK.reset}>
        <EmailMessage
          title={t("resetPassword.title")}
          description={t("resetPassword.description", {
            minutes: expiresInMinutes,
          })}
        />
        <EmailButton href={resetUrl}>{t("resetPassword.action")}</EmailButton>
        <EmailNote>{t("resetPassword.ignore")}</EmailNote>
        <EmailNote>
          {t("shared.linkFallback")}
          <br />
          <Link
            href={resetUrl}
            style={{ color: EMAIL_COLORS.secondary, wordBreak: "break-all" }}
          >
            {resetUrl}
          </Link>
        </EmailNote>
      </EmailBlock>
    </EmailShell>
  )
}

ResetPasswordEmail.PreviewProps = {
  locale: "en",
  email: "ada@example.com",
  resetUrl:
    "http://localhost:3000/api/auth/reset-password/preview-token?callbackURL=%2Freset-password",
  expiresInMinutes: 60,
} satisfies ResetPasswordEmailProps
