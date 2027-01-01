import "server-only"
import { generateId } from "better-auth"
import { and, eq, gte, inArray, lt, sql } from "drizzle-orm"
import { db, type DatabaseTransaction } from "@/db"
import {
  mailFolder,
  mailMessage,
  mailMessageFolder,
} from "@/db/mail-schema"
import type {
  SourceDetail,
  SourceFolder,
  SourceMessage,
} from "@/server/providers/mailbox-source"
import { saveSignals } from "./mail-signals"

export type MailOwner = {
  mailboxId: string
  workspaceId: string
}

type MessageBatch = {
  detail: SourceDetail
  folders: SourceFolder[]
  messages: SourceMessage[]
}

export async function findSyncedIds(
  mailboxId: string,
  providerIds: string[],
  since: Date
) {
  if (providerIds.length === 0) return new Set<string>()
  const synced = await db
    .select({ providerMessageId: mailMessage.providerMessageId })
    .from(mailMessage)
    .where(
      and(
        eq(mailMessage.mailboxId, mailboxId),
        inArray(mailMessage.providerMessageId, providerIds),
        gte(mailMessage.syncedAt, since)
      )
    )
  return new Set(synced.map(({ providerMessageId }) => providerMessageId))
}

async function storeFolders(
  tx: DatabaseTransaction,
  { mailboxId, workspaceId }: MailOwner,
  folders: SourceFolder[]
) {
  if (folders.length === 0) return new Map<string, string>()
  const stored = await tx
    .insert(mailFolder)
    .values(
      folders.map(({ id, kind, name }) => ({
        id: generateId(),
        workspaceId,
        mailboxId,
        providerFolderId: id,
        kind,
        name,
      }))
    )
    .onConflictDoUpdate({
      target: [mailFolder.mailboxId, mailFolder.providerFolderId],
      set: { name: sql`excluded.name`, kind: sql`excluded.kind` },
    })
    .returning({
      id: mailFolder.id,
      providerFolderId: mailFolder.providerFolderId,
    })
  return new Map(
    stored.map(({ id, providerFolderId }) => [providerFolderId, id])
  )
}

export async function storeMessages(
  tx: DatabaseTransaction,
  { mailboxId, workspaceId }: MailOwner,
  { detail, folders, messages }: MessageBatch
) {
  const folderIds = await storeFolders(
    tx,
    { mailboxId, workspaceId },
    folders
  )
  if (messages.length === 0) return

  const syncedAt = new Date()
  const stored = await tx
    .insert(mailMessage)
    .values(
      messages.map((message) => ({
        id: generateId(),
        workspaceId,
        mailboxId,
        providerMessageId: message.id,
        providerThreadId: message.threadId,
        internetMessageId: message.internetMessageId,
        detail,
        subject: message.subject,
        snippet: message.snippet,
        senderName: message.sender.name,
        senderAddress: message.sender.address,
        recipients: message.recipients,
        textBody: message.textBody,
        attachments: message.attachments,
        isUnread: message.isUnread,
        isStarred: message.isStarred,
        receivedAt: message.receivedAt,
        syncedAt,
      }))
    )
    .onConflictDoUpdate({
      target: [mailMessage.mailboxId, mailMessage.providerMessageId],
      set: {
        detail: sql`case when ${mailMessage.detail} = 'full' then 'full' else excluded.detail end`,
        providerThreadId: sql`excluded.provider_thread_id`,
        internetMessageId: sql`excluded.internet_message_id`,
        subject: sql`excluded.subject`,
        snippet: sql`excluded.snippet`,
        senderName: sql`excluded.sender_name`,
        senderAddress: sql`excluded.sender_address`,
        recipients: sql`excluded.recipients`,
        textBody: sql`coalesce(excluded.text_body, ${mailMessage.textBody})`,
        attachments: sql`coalesce(excluded.attachments, ${mailMessage.attachments})`,
        isUnread: sql`excluded.is_unread`,
        isStarred: sql`excluded.is_starred`,
        receivedAt: sql`excluded.received_at`,
        syncedAt,
      },
    })
    .returning({
      id: mailMessage.id,
      providerMessageId: mailMessage.providerMessageId,
    })

  await tx.delete(mailMessageFolder).where(
    inArray(
      mailMessageFolder.messageId,
      stored.map(({ id }) => id)
    )
  )
  const storedIds = new Map(
    stored.map(({ id, providerMessageId }) => [providerMessageId, id])
  )
  const memberships = messages.flatMap((message) =>
    message.folderIds.flatMap((providerFolderId) => {
      const messageId = storedIds.get(message.id)
      const folderId = folderIds.get(providerFolderId)
      return messageId && folderId ? [{ messageId, folderId }] : []
    })
  )
  if (memberships.length > 0) {
    await tx.insert(mailMessageFolder).values(memberships)
  }
  await saveSignals(
    tx,
    messages.flatMap(
      ({ id: providerId, sender, textBody, receivedAt, isBulk }) => {
        const id = storedIds.get(providerId)
        return id
          ? { id, senderAddress: sender.address, textBody, receivedAt, isBulk }
          : []
      }
    )
  )
}

export async function removeMessages(
  tx: DatabaseTransaction,
  mailboxId: string,
  providerIds: string[]
) {
  if (providerIds.length === 0) return
  await tx
    .delete(mailMessage)
    .where(
      and(
        eq(mailMessage.mailboxId, mailboxId),
        inArray(mailMessage.providerMessageId, providerIds)
      )
    )
}

export async function removeUnseenMessages(
  tx: DatabaseTransaction,
  mailboxId: string,
  since: Date
) {
  await tx
    .delete(mailMessage)
    .where(
      and(eq(mailMessage.mailboxId, mailboxId), lt(mailMessage.syncedAt, since))
    )
}
