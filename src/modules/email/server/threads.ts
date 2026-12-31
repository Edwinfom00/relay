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
import { db } from "@/db"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"
import type { MailCategory } from "@/lib/mail-categories"
import type { MailSection } from "@/lib/mail-sections"
import type { MailFolderKind } from "@/modules/email/@types"
import {
  CATEGORY_FOLDERS,
  SORTED_CATEGORIES,
} from "@/modules/email/constants/categories"
import {
  hasListedAttachment,
  hasThreadIn,
  isInFolder,
  matchesFilters,
  type ThreadFilters,
} from "./thread-filters"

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
    and(not(isInFolder(["sent", "drafts"])), not(hasThreadIn("inbox"))),
  spam: null,
  bin: null,
}

function threadKey(mailboxId: string, providerThreadId: string) {
  return `${mailboxId}:${providerThreadId}`
}

function toCategories(folderIds: string[], isImportant: boolean) {
  const sorted: MailCategory[] = SORTED_CATEGORIES.filter((category) =>
    CATEGORY_FOLDERS[category].some((id) => folderIds.includes(id))
  )
  return isImportant ? ["important" as const, ...sorted] : sorted
}

async function summarizeThreads(
  mailboxIds: string[],
  providerThreadIds: string[]
) {
  const rows = await db
    .select({
      mailboxId: mailMessage.mailboxId,
      providerThreadId: mailMessage.providerThreadId,
      messageCount: countDistinct(mailMessage.id),
      isUnread: sql<boolean>`bool_or(${mailMessage.isUnread})`,
      isStarred: sql<boolean>`bool_or(${mailMessage.isStarred})`,
      hasAttachments: sql<boolean>`bool_or(${hasListedAttachment})`,
      isImportant: sql<boolean>`coalesce(bool_or(${mailFolder.kind} = 'important'), false)`,
      categoryFolderIds: sql<
        string[]
      >`coalesce(array_agg(distinct ${mailFolder.providerFolderId}) filter (where ${mailFolder.kind} = 'category'), '{}')`,
    })
    .from(mailMessage)
    .leftJoin(
      mailMessageFolder,
      eq(mailMessageFolder.messageId, mailMessage.id)
    )
    .leftJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
    .where(
      and(
        inArray(mailMessage.mailboxId, mailboxIds),
        inArray(mailMessage.providerThreadId, providerThreadIds)
      )
    )
    .groupBy(mailMessage.mailboxId, mailMessage.providerThreadId)

  return new Map(
    rows.map((row) => [threadKey(row.mailboxId, row.providerThreadId), row])
  )
}

export async function listThreads(
  mailboxIds: string[],
  scope: ThreadScope,
  filters: ThreadFilters,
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
      mailboxId: mailMessage.mailboxId,
      providerThreadId: mailMessage.providerThreadId,
      senderName: mailMessage.senderName,
      senderAddress: mailMessage.senderAddress,
      recipients: mailMessage.recipients,
      subject: mailMessage.subject,
      snippet: mailMessage.snippet,
      receivedAt: mailMessage.receivedAt,
    })
    .from(mailMessage)
    .where(
      and(
        inArray(mailMessage.mailboxId, mailboxIds),
        readFilter(),
        matchesFilters(filters)
      )
    )
    .orderBy(
      mailMessage.mailboxId,
      mailMessage.providerThreadId,
      desc(mailMessage.receivedAt)
    )
    .as("latest")

  const threads = await db
    .select()
    .from(latest)
    .orderBy(desc(latest.receivedAt))
    .limit(limit)
  if (threads.length === 0) return []

  const summaries = await summarizeThreads(
    mailboxIds,
    threads.map(({ providerThreadId }) => providerThreadId)
  )

  return threads.map(({ mailboxId, providerThreadId, ...thread }) => {
    const summary = summaries.get(threadKey(mailboxId, providerThreadId))
    return {
      ...thread,
      messageCount: summary?.messageCount ?? 1,
      isUnread: summary?.isUnread ?? false,
      isStarred: summary?.isStarred ?? false,
      hasAttachments: summary?.hasAttachments ?? false,
      categories: toCategories(
        summary?.categoryFolderIds ?? [],
        summary?.isImportant ?? false
      ),
    }
  })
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
