import "server-only"
import { and, eq } from "drizzle-orm"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { db } from "@/db"
import { mailboxCredential } from "@/db/mailbox-schema"
import { CodedError } from "@/lib/error-code"
import type { DeliveryAccess } from "@/server/providers/mailbox-delivery"
import {
  ClientRefusal,
  hasRequiredScopes,
  isOAuthMailProvider,
  renewAccess,
} from "@/server/providers/mailbox-oauth"
import { openSecret, sealSecret } from "./credential-cipher"

type MailAccessRequest = {
  mailboxId: string
  provider: MailProvider
  mustRenew?: boolean
}

type MailAccess = { status: "open"; accessToken: string } | { status: "lost" }

type MailActions =
  | { status: "open"; access: DeliveryAccess }
  | { status: "lost" }
  | { status: "unapproved" }

const RENEWAL_MARGIN_MS = 5 * 60_000

export async function openMailAccess({
  mailboxId,
  provider,
  mustRenew = false,
}: MailAccessRequest): Promise<MailAccess> {
  const [credential] = await db
    .select({
      sealedSecret: mailboxCredential.sealedSecret,
      keyVersion: mailboxCredential.keyVersion,
    })
    .from(mailboxCredential)
    .where(eq(mailboxCredential.mailboxId, mailboxId))
  if (!credential) return { status: "lost" }

  const secret = openSecret(mailboxId, credential)
  if (secret.kind !== "oauth") throw new CodedError("mail_access_unsupported")

  const isFresh = secret.expiresAt > Date.now() + RENEWAL_MARGIN_MS
  if (isFresh && !mustRenew) {
    return { status: "open", accessToken: secret.accessToken }
  }

  const renewal = await renewAccess(provider, secret.refreshToken)
  if (renewal.status === "revoked") return { status: "lost" }

  const { accessToken, refreshToken, expiresAt } = renewal
  await db
    .update(mailboxCredential)
    .set(
      sealSecret(mailboxId, {
        kind: "oauth",
        accessToken,
        refreshToken,
        expiresAt,
      })
    )
    .where(
      and(
        eq(mailboxCredential.mailboxId, mailboxId),
        eq(mailboxCredential.sealedSecret, credential.sealedSecret)
      )
    )
  return { status: "open", accessToken }
}

export async function openMailActions(
  request: MailAccessRequest
): Promise<MailActions> {
  const { mailboxId, provider } = request
  const [credential] = await db
    .select({
      sealedSecret: mailboxCredential.sealedSecret,
      keyVersion: mailboxCredential.keyVersion,
      scopes: mailboxCredential.scopes,
    })
    .from(mailboxCredential)
    .where(eq(mailboxCredential.mailboxId, mailboxId))
  if (!credential) return { status: "lost" }

  if (isOAuthMailProvider(provider)) {
    if (!hasRequiredScopes(provider, credential.scopes)) {
      return { status: "unapproved" }
    }
    try {
      const opened = await openMailAccess(request)
      if (opened.status === "lost") return opened
      const { accessToken } = opened
      return { status: "open", access: { kind: "token", accessToken } }
    } catch (error) {
      if (error instanceof ClientRefusal && error.needsApproval) {
        return { status: "unapproved" }
      }
      throw error
    }
  }

  const secret = openSecret(mailboxId, credential)
  if (secret.kind !== "password") throw new CodedError("mail_access_unsupported")
  const { host, username, password } = secret
  return {
    status: "open",
    access: { kind: "password", host, username, password },
  }
}
