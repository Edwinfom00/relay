import { createEmailTranslator } from "@/lib/i18n/translator"
import type { VerificationCodeEmailProps } from "@/modules/emails/@types"
import { MASCOT_ARTWORK } from "@/modules/emails/constants"
import { CodeDisplay } from "@/modules/emails/ui/components/code-display"
import { EmailBlock } from "@/modules/emails/ui/components/email-block"
import { EmailMessage } from "@/modules/emails/ui/components/email-message"
import { EmailNote } from "@/modules/emails/ui/components/email-note"
import { EmailShell } from "@/modules/emails/ui/components/email-shell"

export default function VerificationCodeEmail({
  locale,
  email,
  code,
  purpose,
  expiresInMinutes,
}: VerificationCodeEmailProps) {
  const t = createEmailTranslator(locale)

  return (
    <EmailShell
      locale={locale}
      preview={t("verificationCode.preview", { minutes: expiresInMinutes })}
      topic={t("shared.topics.code")}
      reason={t("shared.requestReason", { email })}
    >
      <EmailBlock artwork={MASCOT_ARTWORK.code}>
        <EmailMessage
          title={t(`verificationCode.purposes.${purpose}.title`)}
          description={t(`verificationCode.purposes.${purpose}.description`)}
        />
        <CodeDisplay code={code} />
        <EmailNote>
          {t("verificationCode.expiry", { minutes: expiresInMinutes })}
          <br />
          {t("verificationCode.ignore")}
        </EmailNote>
      </EmailBlock>
    </EmailShell>
  )
}

VerificationCodeEmail.PreviewProps = {
  locale: "en",
  email: "ada@example.com",
  code: "482915",
  purpose: "email-verification",
  expiresInMinutes: 5,
} satisfies VerificationCodeEmailProps
