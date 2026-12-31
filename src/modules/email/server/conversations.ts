import "server-only"
import { and, desc, eq, exists, inArray, sql } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { mailMessage } from "@/db/mail-schema"
import { mailbox } from "@/db/mailbox-schema"
import { replyDraft } from "@/db/reply-draft-schema"
import {
  getMailboxSource,
  isSyncedProvider,
} from "@/server/providers/mailbox-source"
import { isInFolder } from "./thread-filters"

const CONVERSATION_MESSAGES_MAX = 100

const opened = alias(mailMessage, "opened")

export async function listConversation(
  mailboxIds: string[],
  messageIds: string[],
  userId: string
) {
  if (mailboxIds.length === 0 || messageIds.length === 0) return []

  const rows = await db
    .select({
      id: mailMessage.id,
      mailboxId: mailMessage.mailboxId,
      provider: mailbox.provider,
      address: mailbox.address,
      providerThreadId: mailMessage.providerThreadId,
      subject: mailMessage.subject,
      snippet: mailMessage.snippet,
      senderName: mailMessage.senderName,
      senderAddress: mailMessage.senderAddress,
      recipients: mailMessage.recipients,
      attachments: mailMessage.attachments,
      isUnread: mailMessage.isUnread,
      isStarred: mailMessage.isStarred,
      isDraft: sql<boolean>`${isInFolder(["drafts"])}`,
      receivedAt: mailMessage.receivedAt,
      draft: {
        mode: replyDraft.mode,
        to: replyDraft.to,
        cc: replyDraft.cc,
        bcc: replyDraft.bcc,
        subject: replyDraft.subject,
        html: replyDraft.html,
        quotesOriginal: replyDraft.quotesOriginal,
      },
    })
    .from(mailMessage)
    .innerJoin(mailbox, eq(mailbox.id, mailMessage.mailboxId))
    .leftJoin(
      replyDraft,
      and(
        eq(replyDraft.messageId, mailMessage.id),
        eq(replyDraft.userId, userId)
      )
    )
    .where(
      and(
        inArray(mailMessage.mailboxId, mailboxIds),
        exists(
          db
            .select({ id: opened.id })
            .from(opened)
            .where(
              and(
                inArray(opened.id, messageIds),
                eq(opened.mailboxId, mailMessage.mailboxId),
                eq(opened.providerThreadId, mailMessage.providerThreadId)
              )
            )
        )
      )
    )
    .orderBy(desc(mailMessage.receivedAt), desc(mailMessage.id))
    .limit(CONVERSATION_MESSAGES_MAX)

  return rows.map(({ provider, providerThreadId, ...mail }) => ({
    ...mail,
    webUrl: isSyncedProvider(provider)
      ? getMailboxSource(provider).webUrl(mail.address, providerThreadId)
      : null,
  }))
}

export type StoredMail = Awaited<ReturnType<typeof listConversation>>[number]
