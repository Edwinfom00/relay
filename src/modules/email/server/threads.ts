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
import { BUNDLED_THREADS_MAX } from "@/modules/email/constants"
import {
  CATEGORY_FOLDERS,
  SORTED_CATEGORIES,
} from "@/modules/email/constants/categories"
import { bundleKey } from "./thread-bundles"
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

async function readMessages(ids: string[]) {
  const messages = await db
    .select({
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
    .where(inArray(mailMessage.id, ids))
  return new Map(messages.map((message) => [message.id, message]))
}

function isJoined(scope: ThreadScope) {
  return !(
    "section" in scope &&
    (scope.section === "sent" || scope.section === "drafts")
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
      senderAddress: mailMessage.senderAddress,
      subject: mailMessage.subject,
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

  const keyed = db
    .select({
      id: latest.id,
      mailboxId: latest.mailboxId,
      providerThreadId: latest.providerThreadId,
      receivedAt: latest.receivedAt,
      key: (isJoined(scope)
        ? bundleKey(latest)
        : sql<string>`${latest.providerThreadId}`
      ).as("bundle_key"),
    })
    .from(latest)
    .as("keyed")

  const bundles = await db
    .select({
      mailboxId: keyed.mailboxId,
      ids: sql<
        string[]
      >`array_agg(${keyed.id} order by ${keyed.receivedAt} desc)`,
      threadIds: sql<string[]>`array_agg(${keyed.providerThreadId})`,
    })
    .from(keyed)
    .groupBy(keyed.mailboxId, keyed.key)
    .orderBy(sql`max(${keyed.receivedAt}) desc`)
    .limit(limit)
  if (bundles.length === 0) return []

  const [messages, summaries] = await Promise.all([
    readMessages(
      bundles.flatMap(({ ids }) => ids.slice(0, BUNDLED_THREADS_MAX))
    ),
    summarizeThreads(
      mailboxIds,
      bundles.flatMap(({ threadIds }) => threadIds)
    ),
  ])

  return bundles.flatMap(({ mailboxId, ids, threadIds }) => {
    const [thread, ...others] = ids.flatMap((id) => messages.get(id) ?? [])
    if (!thread) return []
    const joined = threadIds.flatMap(
      (threadId) => summaries.get(threadKey(mailboxId, threadId)) ?? []
    )
    return {
      ...thread,
      messageCount: joined.reduce(
        (total, { messageCount }) => total + messageCount,
        0
      ),
      isUnread: joined.some(({ isUnread }) => isUnread),
      isStarred: joined.some(({ isStarred }) => isStarred),
      hasAttachments: joined.some(({ hasAttachments }) => hasAttachments),
      categories: toCategories(
        joined.flatMap(({ categoryFolderIds }) => categoryFolderIds),
        joined.some(({ isImportant }) => isImportant)
      ),
      bundled: others.length > 0 ? [thread, ...others] : [],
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
