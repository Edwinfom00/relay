import "server-only"
import { and, desc, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import {
  mailFolder,
  mailMessage,
  mailMessageFolder,
} from "@/db/mail-schema"

export async function listInboxThreads(mailboxIds: string[], limit: number) {
  if (mailboxIds.length === 0) return []
  const latest = db
    .selectDistinctOn([mailMessage.mailboxId, mailMessage.providerThreadId], {
      id: mailMessage.id,
      senderName: mailMessage.senderName,
      senderAddress: mailMessage.senderAddress,
      subject: mailMessage.subject,
      snippet: mailMessage.snippet,
      isUnread: mailMessage.isUnread,
      receivedAt: mailMessage.receivedAt,
    })
    .from(mailMessage)
    .innerJoin(
      mailMessageFolder,
      eq(mailMessageFolder.messageId, mailMessage.id)
    )
    .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
    .where(
      and(
        inArray(mailMessage.mailboxId, mailboxIds),
        eq(mailFolder.kind, "inbox")
      )
    )
    .orderBy(
      mailMessage.mailboxId,
      mailMessage.providerThreadId,
      desc(mailMessage.receivedAt)
    )
    .as("latest")

  return db.select().from(latest).orderBy(desc(latest.receivedAt)).limit(limit)
}
