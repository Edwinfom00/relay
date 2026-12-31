import "server-only"
import { and, eq } from "drizzle-orm"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { db } from "@/db"
import { mailboxCredential } from "@/db/mailbox-schema"
import { CodedError } from "@/lib/error-code"
import { renewAccess } from "@/server/providers/mailbox-oauth"
import { openSecret, sealSecret } from "./credential-cipher"

type MailAccessRequest = {
  mailboxId: string
  provider: MailProvider
  mustRenew?: boolean
}

type MailAccess = { status: "open"; accessToken: string } | { status: "lost" }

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
