import type { Locale } from "@/lib/i18n/config"
import type { VERIFICATION_CODE_PURPOSES } from "@/modules/emails/constants"

export type EmailArtwork = { path: string }

export type VerificationCodePurpose =
  (typeof VERIFICATION_CODE_PURPOSES)[number]

type EmailBaseProps = {
  locale: Locale
  email: string
}

export type WelcomeEmailProps = EmailBaseProps & {
  name: string
  workspaceUrl: string
}

export type VerificationCodeEmailProps = EmailBaseProps & {
  code: string
  purpose: VerificationCodePurpose
  expiresInMinutes: number
}

export type ResetPasswordEmailProps = EmailBaseProps & {
  resetUrl: string
  expiresInMinutes: number
}

export type PasswordChangedEmailProps = EmailBaseProps & {
  changedAt: Date
  signInUrl: string
}

export type SignInDevice = {
  browser: string
  system: string
}

export type NewSignInEmailProps = EmailBaseProps & {
  device?: SignInDevice
  ipAddress?: string
  signedInAt: Date
  signInUrl: string
}

export type WorkspaceInvitationEmailProps = EmailBaseProps & {
  inviterName: string
  workspaceName: string
  code: string
  expiresInHours: number
  invitationUrl: string
}
