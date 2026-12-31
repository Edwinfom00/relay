import { createEmailTranslator } from "@/lib/i18n/translator"
import type { WorkspaceInvitationEmailProps } from "@/modules/emails/@types"
import { ENVELOPE_ARTWORK } from "@/modules/emails/constants"
import { EmailBlock } from "@/modules/emails/ui/components/email-block"
import { EmailButton } from "@/modules/emails/ui/components/email-button"
import { EmailMessage } from "@/modules/emails/ui/components/email-message"
import { EmailNote } from "@/modules/emails/ui/components/email-note"
import { EmailShell } from "@/modules/emails/ui/components/email-shell"

export default function WorkspaceInvitationEmail({
  locale,
  email,
  inviterName,
  workspaceName,
  invitationUrl,
}: WorkspaceInvitationEmailProps) {
  const t = createEmailTranslator(locale)

  return (
    <EmailShell
      locale={locale}
      preview={t("workspaceInvitation.preview", { inviterName })}
      topic={t("shared.topics.invitation")}
      reason={t("workspaceInvitation.reason", { email, inviterName })}
    >
      <EmailBlock artwork={ENVELOPE_ARTWORK[locale]}>
        <EmailMessage
          title={t("workspaceInvitation.title", { workspaceName })}
          description={t("workspaceInvitation.description", { inviterName })}
        />
        <EmailButton href={invitationUrl}>
          {t("workspaceInvitation.action")}
        </EmailButton>
        <EmailNote>{t("workspaceInvitation.body", { email })}</EmailNote>
      </EmailBlock>
    </EmailShell>
  )
}

WorkspaceInvitationEmail.PreviewProps = {
  locale: "en",
  email: "ada@example.com",
  inviterName: "Claire Dubois",
  workspaceName: "Atelier Nord",
  invitationUrl: "http://localhost:3000/sign-in",
} satisfies WorkspaceInvitationEmailProps
