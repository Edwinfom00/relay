import "server-only"
import {
  and,
  countDistinct,
  desc,
  eq,
  exists,
  inArray,
  not,
  or,
  sql,
  type SQL,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"
import type { MailSection } from "@/lib/mail-sections"
import type { MailFolderKind } from "@/modules/email/@types"

const sibling = alias(mailMessage, "sibling")

function isInFolder(kinds: MailFolderKind[]) {
  return exists(
    db
      .select({ id: mailFolder.id })
      .from(mailMessageFolder)
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(
          eq(mailMessageFolder.messageId, mailMessage.id),
          inArray(mailFolder.kind, kinds)
        )
      )
  )
}

function hasThreadInInbox() {
  return exists(
    db
      .select({ id: sibling.id })
      .from(sibling)
      .innerJoin(
        mailMessageFolder,
        eq(mailMessageFolder.messageId, sibling.id)
      )
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(
          eq(sibling.mailboxId, mailMessage.mailboxId),
          eq(sibling.providerThreadId, mailMessage.providerThreadId),
          eq(mailFolder.kind, "inbox")
        )
      )
  )
}

function isInFolderId(folderId: string) {
  return exists(
    db
      .select({ id: mailMessageFolder.folderId })
      .from(mailMessageFolder)
      .where(
        and(
          eq(mailMessageFolder.messageId, mailMessage.id),
          eq(mailMessageFolder.folderId, folderId)
        )
      )
  )
}

export type ThreadScope = { section: MailSection } | { folderId: string }

const SECTION_FILTERS: Record<MailSection, (() => SQL | undefined) | null> = {
  inbox: () => isInFolder(["inbox"]),
  starred: () => eq(mailMessage.isStarred, true),
  drafts: () => isInFolder(["drafts"]),
  sent: () => isInFolder(["sent"]),
  archive: () =>
    and(not(isInFolder(["sent", "drafts"])), not(hasThreadInInbox())),
  spam: null,
  bin: null,
}

export async function listThreads(
  mailboxIds: string[],
  scope: ThreadScope,
  limit: number
) {
  const readFilter =
    "folderId" in scope
      ? () => isInFolderId(scope.folderId)
      : SECTION_FILTERS[scope.section]
  if (mailboxIds.length === 0 || !readFilter) return []

  const latest = db
    .selectDistinctOn([mailMessage.mailboxId, mailMessage.providerThreadId], {
      id: mailMessage.id,
      senderName: mailMessage.senderName,
      senderAddress: mailMessage.senderAddress,
      recipients: mailMessage.recipients,
      subject: mailMessage.subject,
      snippet: mailMessage.snippet,
      isUnread: mailMessage.isUnread,
      receivedAt: mailMessage.receivedAt,
    })
    .from(mailMessage)
    .where(and(inArray(mailMessage.mailboxId, mailboxIds), readFilter()))
    .orderBy(
      mailMessage.mailboxId,
      mailMessage.providerThreadId,
      desc(mailMessage.receivedAt)
    )
    .as("latest")

  return db.select().from(latest).orderBy(desc(latest.receivedAt)).limit(limit)
}

export async function countThreads(mailboxIds: string[]) {
  if (mailboxIds.length === 0) return { inbox: 0, drafts: 0 }

  const rows = await db
    .select({
      kind: mailFolder.kind,
      threads: countDistinct(
        sql`(${mailMessage.mailboxId}, ${mailMessage.providerThreadId})`
      ),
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
        or(
          and(eq(mailFolder.kind, "inbox"), eq(mailMessage.isUnread, true)),
          eq(mailFolder.kind, "drafts")
        )
      )
    )
    .groupBy(mailFolder.kind)

  function threadsIn(kind: MailFolderKind) {
    return rows.find((row) => row.kind === kind)?.threads ?? 0
  }

  return { inbox: threadsIn("inbox"), drafts: threadsIn("drafts") }
}
