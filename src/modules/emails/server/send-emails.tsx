import "server-only"
import { createEmailTranslator } from "@/lib/i18n/translator"
import type {
  NewSignInEmailProps,
  PasswordChangedEmailProps,
  ResetPasswordEmailProps,
  VerificationCodeEmailProps,
  WelcomeEmailProps,
  WorkspaceInvitationEmailProps,
} from "@/modules/emails/@types"
import NewSignInEmail from "@/modules/emails/ui/views/new-sign-in-email"
import PasswordChangedEmail from "@/modules/emails/ui/views/password-changed-email"
import ResetPasswordEmail from "@/modules/emails/ui/views/reset-password-email"
import VerificationCodeEmail from "@/modules/emails/ui/views/verification-code-email"
import WelcomeEmail from "@/modules/emails/ui/views/welcome-email"
import WorkspaceInvitationEmail from "@/modules/emails/ui/views/workspace-invitation-email"
import { MailSender, sendMail } from "@/server/providers/mail"
import { safeName } from "./safe-name"

type Deliverable<TProps> = TProps & { idempotencyKey?: string }

function emailLocalPart(email: string) {
  return email.split("@")[0]
}

export async function sendWelcomeEmail({
  idempotencyKey,
  ...props
}: Deliverable<WelcomeEmailProps>) {
  const t = createEmailTranslator(props.locale)
  const name = safeName(props.name, emailLocalPart(props.email))
  await sendMail({
    sender: MailSender.Welcome,
    to: props.email,
    subject: t("welcome.subject"),
    react: <WelcomeEmail {...props} name={name} />,
    idempotencyKey,
  })
}

export async function sendVerificationCodeEmail({
  idempotencyKey,
  ...props
}: Deliverable<VerificationCodeEmailProps>) {
  const t = createEmailTranslator(props.locale)
  await sendMail({
    sender: MailSender.Security,
    to: props.email,
    subject: t("verificationCode.subject", { code: props.code }),
    react: <VerificationCodeEmail {...props} />,
    idempotencyKey,
  })
}

export async function sendResetPasswordEmail({
  idempotencyKey,
  ...props
}: Deliverable<ResetPasswordEmailProps>) {
  const t = createEmailTranslator(props.locale)
  await sendMail({
    sender: MailSender.Security,
    to: props.email,
    subject: t("resetPassword.subject"),
    react: <ResetPasswordEmail {...props} />,
    idempotencyKey,
  })
}

export async function sendPasswordChangedEmail({
  idempotencyKey,
  ...props
}: Deliverable<PasswordChangedEmailProps>) {
  const t = createEmailTranslator(props.locale)
  await sendMail({
    sender: MailSender.Security,
    to: props.email,
    subject: t("passwordChanged.subject"),
    react: <PasswordChangedEmail {...props} />,
    idempotencyKey,
  })
}

export async function sendNewSignInEmail({
  idempotencyKey,
  ...props
}: Deliverable<NewSignInEmailProps>) {
  const t = createEmailTranslator(props.locale)
  await sendMail({
    sender: MailSender.Security,
    to: props.email,
    subject: t("newSignIn.subject"),
    react: <NewSignInEmail {...props} />,
    idempotencyKey,
  })
}

export async function sendWorkspaceInvitationEmail({
  idempotencyKey,
  ...props
}: Deliverable<WorkspaceInvitationEmailProps>) {
  const t = createEmailTranslator(props.locale)
  const inviterName = safeName(
    props.inviterName,
    t("workspaceInvitation.unnamedInviter")
  )
  const workspaceName = safeName(
    props.workspaceName,
    t("workspaceInvitation.unnamedWorkspace")
  )
  await sendMail({
    sender: MailSender.Invitations,
    to: props.email,
    subject: t("workspaceInvitation.subject", { inviterName }),
    react: (
      <WorkspaceInvitationEmail
        {...props}
        inviterName={inviterName}
        workspaceName={workspaceName}
      />
    ),
    idempotencyKey,
  })
}
