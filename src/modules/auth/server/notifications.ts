import "server-only"
import { and, eq, ne } from "drizzle-orm"
import { getLocale } from "next-intl/server"
import { after } from "next/server"
import { db } from "@/db"
import { session as sessionTable, user as userTable } from "@/db/auth-schema"
import { appUrl } from "@/lib/app-url"
import type { Locale } from "@/lib/i18n/config"
import {
  AUTH_ROUTES,
  EMAIL_VERIFICATION_PURPOSE,
  RESET_PASSWORD_EXPIRES_IN_SECONDS,
  VERIFICATION_CODE_EXPIRES_IN_SECONDS,
} from "@/modules/auth/constants"
import {
  sendNewSignInEmail,
  sendPasswordChangedEmail,
  sendResetPasswordEmail,
  sendVerificationCodeEmail,
  sendWelcomeEmail,
  sendWorkspaceInvitationEmail,
} from "@/modules/emails/server"
import { describeDevice } from "./describe-device"

const SIGN_UP_WINDOW_MS = 60_000

type AccountUser = { id: string; name: string; email: string }

type WorkspaceInvitation = {
  email: string
  code: string
  inviterName: string
  workspaceName: string
  expiresInHours: number
}

type CreatedSession = {
  id: string
  userId: string
  createdAt: Date
  ipAddress?: string | null
  userAgent?: string | null
}

async function notifyInBackground(send: (locale: Locale) => Promise<void>) {
  const locale = await getLocale()
  after(async () => {
    try {
      await send(locale)
    } catch (error) {
      console.error("[auth] Notification email failed", error)
    }
  })
}

async function findNewSignInRecipient(session: CreatedSession) {
  const [account] = await db
    .select({ email: userTable.email, createdAt: userTable.createdAt })
    .from(userTable)
    .where(eq(userTable.id, session.userId))
  if (!account) return undefined

  const accountAge = session.createdAt.getTime() - account.createdAt.getTime()
  if (accountAge < SIGN_UP_WINDOW_MS) return undefined

  const [knownSession] = await db
    .select({ id: sessionTable.id })
    .from(sessionTable)
    .where(
      and(
        eq(sessionTable.userId, session.userId),
        ne(sessionTable.id, session.id),
        eq(sessionTable.userAgent, session.userAgent ?? "")
      )
    )
    .limit(1)
  return knownSession ? undefined : account.email
}

export function notifyWelcome(user: AccountUser) {
  return notifyInBackground((locale) =>
    sendWelcomeEmail({
      locale,
      email: user.email,
      name: user.name,
      workspaceUrl: appUrl(AUTH_ROUTES.afterSignIn),
      idempotencyKey: `welcome/${user.id}`,
    })
  )
}

export function notifyVerificationCode(email: string, code: string) {
  return notifyInBackground((locale) =>
    sendVerificationCodeEmail({
      locale,
      email,
      code,
      purpose: EMAIL_VERIFICATION_PURPOSE,
      expiresInMinutes: VERIFICATION_CODE_EXPIRES_IN_SECONDS / 60,
    })
  )
}

export function notifyWorkspaceInvitation(invitation: WorkspaceInvitation) {
  return notifyInBackground((locale) =>
    sendWorkspaceInvitationEmail({
      locale,
      ...invitation,
      invitationUrl: appUrl(AUTH_ROUTES.afterSignIn),
    })
  )
}

export function notifyNewSignIn(session: CreatedSession) {
  return notifyInBackground(async (locale) => {
    const email = await findNewSignInRecipient(session)
    if (!email) return

    await sendNewSignInEmail({
      locale,
      email,
      device: describeDevice(session.userAgent),
      ipAddress: session.ipAddress ?? undefined,
      signedInAt: session.createdAt,
      signInUrl: appUrl(AUTH_ROUTES.signIn),
      idempotencyKey: `new-sign-in/${session.id}`,
    })
  })
}

export function notifyResetPassword(user: AccountUser, resetUrl: string) {
  return notifyInBackground((locale) =>
    sendResetPasswordEmail({
      locale,
      email: user.email,
      resetUrl,
      expiresInMinutes: RESET_PASSWORD_EXPIRES_IN_SECONDS / 60,
    })
  )
}

export function notifyPasswordChanged(user: AccountUser) {
  const changedAt = new Date()
  return notifyInBackground((locale) =>
    sendPasswordChangedEmail({
      locale,
      email: user.email,
      changedAt,
      signInUrl: appUrl(AUTH_ROUTES.signIn),
    })
  )
}
