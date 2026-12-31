import { createEmailTranslator } from "@/lib/i18n/translator"
import type { WelcomeEmailProps } from "@/modules/emails/@types"
import { ENVELOPE_ARTWORK, WELCOME_PRINCIPLES } from "@/modules/emails/constants"
import { EmailBlock } from "@/modules/emails/ui/components/email-block"
import { EmailButton } from "@/modules/emails/ui/components/email-button"
import { EmailMessage } from "@/modules/emails/ui/components/email-message"
import { EmailShell } from "@/modules/emails/ui/components/email-shell"
import { EmailTitle } from "@/modules/emails/ui/components/email-title"
import { PrincipleList } from "@/modules/emails/ui/components/principle-list"

export default function WelcomeEmail({
  locale,
  email,
  name,
  workspaceUrl,
}: WelcomeEmailProps) {
  const t = createEmailTranslator(locale)

  return (
    <EmailShell
      locale={locale}
      preview={t("welcome.preview")}
      topic={t("shared.topics.welcome")}
      reason={t("shared.accountReason", { email })}
    >
      <EmailBlock artwork={ENVELOPE_ARTWORK[locale]}>
        <EmailMessage
          title={t("welcome.title", { name })}
          description={t("welcome.description")}
        />
        <EmailButton href={workspaceUrl}>{t("welcome.action")}</EmailButton>
      </EmailBlock>
      <EmailBlock>
        <EmailTitle as="h2">{t("welcome.principlesTitle")}</EmailTitle>
        <PrincipleList
          items={WELCOME_PRINCIPLES.map((principle) => ({
            title: t(`welcome.principles.${principle}.title`),
            description: t(`welcome.principles.${principle}.description`),
          }))}
        />
      </EmailBlock>
    </EmailShell>
  )
}

WelcomeEmail.PreviewProps = {
  locale: "en",
  email: "ada@example.com",
  name: "Ada Martin",
  workspaceUrl: "http://localhost:3000/continue",
} satisfies WelcomeEmailProps
