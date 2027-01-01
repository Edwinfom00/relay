import "server-only"
import { generateId } from "better-auth"
import { and, eq } from "drizzle-orm"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { db } from "@/db"
import {
  mailbox,
  mailboxCredential,
  mailboxPermission,
} from "@/db/mailbox-schema"
import { errorCode } from "@/lib/error-code"
import { MAILBOX_ACTIONS, type MailboxAction } from "@/modules/accounts/constants"
import { revokeAccess } from "@/server/providers/mailbox-oauth"
import { openSecret, sealSecret, type MailboxSecret } from "./credential-cipher"

export type MailboxActor = {
  userId: string
  workspaceId: string
}

type MailboxConnection = {
  address: string
  provider: MailProvider
  secret: MailboxSecret
  scopes: string[]
}

type ConnectMailboxResult =
  | { status: "connected"; mailboxId: string }
  | { status: "already-connected" }

export async function connectMailbox(
  { userId, workspaceId }: MailboxActor,
  { address, provider, secret, scopes }: MailboxConnection
): Promise<ConnectMailboxResult> {
  return db.transaction(async (tx) => {
    const [connected] = await tx
      .insert(mailbox)
      .values({
        id: generateId(),
        workspaceId,
        connectedBy: userId,
        address: address.toLowerCase(),
        provider,
      })
      .onConflictDoUpdate({
        target: [mailbox.workspaceId, mailbox.address],
        set: { provider, status: "active", updatedAt: new Date() },
        setWhere: eq(mailbox.connectedBy, userId),
      })
      .returning({ id: mailbox.id })
    if (!connected) return { status: "already-connected" }

    const credential = {
      ...sealSecret(connected.id, secret),
      scopes,
      updatedAt: new Date(),
    }
    await tx
      .insert(mailboxCredential)
      .values({ mailboxId: connected.id, workspaceId, ...credential })
      .onConflictDoUpdate({
        target: mailboxCredential.mailboxId,
        set: credential,
      })
    await tx
      .insert(mailboxPermission)
      .values(
        MAILBOX_ACTIONS.map((action) => ({
          mailboxId: connected.id,
          workspaceId,
          userId,
          action,
        }))
      )
      .onConflictDoNothing()
    return { status: "connected", mailboxId: connected.id }
  })
}

export async function getMailbox(
  { userId, workspaceId }: MailboxActor,
  mailboxId: string
) {
  const [connected] = await db
    .select({
      address: mailbox.address,
      provider: mailbox.provider,
      name: mailbox.name,
      status: mailbox.status,
      importsOlderMail: mailbox.importsOlderMail,
    })
    .from(mailbox)
    .where(
      and(
        eq(mailbox.id, mailboxId),
        eq(mailbox.workspaceId, workspaceId),
        eq(mailbox.connectedBy, userId)
      )
    )
  return connected
}

async function listPermittedMailboxes(
  { userId, workspaceId }: MailboxActor,
  action: MailboxAction
) {
  return db
    .select({
      id: mailbox.id,
      address: mailbox.address,
      name: mailbox.name,
      provider: mailbox.provider,
    })
    .from(mailbox)
    .innerJoin(mailboxPermission, eq(mailboxPermission.mailboxId, mailbox.id))
    .where(
      and(
        eq(mailbox.workspaceId, workspaceId),
        eq(mailboxPermission.userId, userId),
        eq(mailboxPermission.action, action)
      )
    )
    .orderBy(mailbox.createdAt)
}

export async function listReadableMailboxes(actor: MailboxActor) {
  return listPermittedMailboxes(actor, "read")
}

export async function listSendableMailboxes(actor: MailboxActor) {
  return listPermittedMailboxes(actor, "send")
}

export async function findPermittedMailbox(
  userId: string,
  mailboxId: string,
  action: MailboxAction
) {
  const [permitted] = await db
    .select({
      workspaceId: mailbox.workspaceId,
      address: mailbox.address,
      provider: mailbox.provider,
    })
    .from(mailbox)
    .innerJoin(mailboxPermission, eq(mailboxPermission.mailboxId, mailbox.id))
    .where(
      and(
        eq(mailbox.id, mailboxId),
        eq(mailboxPermission.userId, userId),
        eq(mailboxPermission.action, action)
      )
    )
  return permitted
}

async function revokeMailboxAccess(mailboxId: string, provider: MailProvider) {
  try {
    const [credential] = await db
      .select({
        sealedSecret: mailboxCredential.sealedSecret,
        keyVersion: mailboxCredential.keyVersion,
      })
      .from(mailboxCredential)
      .where(eq(mailboxCredential.mailboxId, mailboxId))
    if (!credential) return

    const secret = openSecret(mailboxId, credential)
    if (secret.kind === "oauth") {
      await revokeAccess(provider, secret.refreshToken)
    }
  } catch (error) {
    console.warn("[accounts] Access was not revoked", errorCode(error))
  }
}

export async function disconnectMailbox(userId: string, mailboxId: string) {
  const isOwned = and(
    eq(mailbox.id, mailboxId),
    eq(mailbox.connectedBy, userId)
  )
  const [owned] = await db
    .select({ provider: mailbox.provider })
    .from(mailbox)
    .where(isOwned)
  if (!owned) return

  await revokeMailboxAccess(mailboxId, owned.provider)
  await db.delete(mailbox).where(isOwned)
}
