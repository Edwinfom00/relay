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

function toCategories(folderIds: string[], isImportant: boolean) {
  const sorted: MailCategory[] = SORTED_CATEGORIES.filter((category) =>
    CATEGORY_FOLDERS[category].some((id) => folderIds.includes(id))
  )
  return isImportant ? ["important" as const, ...sorted] : sorted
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

  const newest = sql`max(${keyed.receivedAt}) desc`
  const bundles = db
    .select({
      position: sql<number>`row_number() over (order by ${newest})`
        .mapWith(Number)
        .as("position"),
      mailboxId: keyed.mailboxId,
      ids: sql<
        string[]
      >`(array_agg(${keyed.id} order by ${keyed.receivedAt} desc))[1:${sql.raw(String(BUNDLED_THREADS_MAX))}]`.as(
        "ids"
      ),
      threadIds: sql<
        string[]
      >`array_agg(${keyed.providerThreadId})`.as("thread_ids"),
    })
    .from(keyed)
    .groupBy(keyed.mailboxId, keyed.key)
    .orderBy(newest)
    .limit(limit)
    .as("bundles")

  const summary = db
    .select({
      messageCount: countDistinct(mailMessage.id).as("message_count"),
      isUnread: sql<boolean>`bool_or(${mailMessage.isUnread})`.as(
        "any_unread"
      ),
      isStarred: sql<boolean>`bool_or(${mailMessage.isStarred})`.as(
        "any_starred"
      ),
      hasAttachments: sql<boolean>`bool_or(${hasListedAttachment})`.as(
        "any_attachment"
      ),
      isImportant:
        sql<boolean>`coalesce(bool_or(${mailFolder.kind} = 'important'), false)`.as(
          "any_important"
        ),
      categoryFolderIds: sql<
        string[]
      >`coalesce(array_agg(distinct ${mailFolder.providerFolderId}) filter (where ${mailFolder.kind} = 'category'), '{}')`.as(
        "category_folder_ids"
      ),
    })
    .from(mailMessage)
    .leftJoin(
      mailMessageFolder,
      eq(mailMessageFolder.messageId, mailMessage.id)
    )
    .leftJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
    .where(
      and(
        eq(mailMessage.mailboxId, bundles.mailboxId),
        sql`${mailMessage.providerThreadId} = any(${bundles.threadIds})`
      )
    )
    .as("summary")

  const rows = await db
    .select({
      position: bundles.position,
      messageCount: summary.messageCount,
      isUnread: summary.isUnread,
      isStarred: summary.isStarred,
      hasAttachments: summary.hasAttachments,
      isImportant: summary.isImportant,
      categoryFolderIds: summary.categoryFolderIds,
      mail: {
        id: mailMessage.id,
        senderName: mailMessage.senderName,
        senderAddress: mailMessage.senderAddress,
        recipients: mailMessage.recipients,
        subject: mailMessage.subject,
        snippet: mailMessage.snippet,
        isUnread: mailMessage.isUnread,
        receivedAt: mailMessage.receivedAt,
      },
    })
    .from(bundles)
    .innerJoinLateral(summary, sql`true`)
    .innerJoin(mailMessage, sql`${mailMessage.id} = any(${bundles.ids})`)
    .orderBy(
      bundles.position,
      sql`array_position(${bundles.ids}, ${mailMessage.id})`
    )

  const threads = new Map<number, typeof rows>()
  for (const row of rows) {
    const bundled = threads.get(row.position)
    if (bundled) bundled.push(row)
    else threads.set(row.position, [row])
  }

  return [...threads.values()].map((bundled) => {
    const [{ mail, categoryFolderIds, isImportant, ...joined }] = bundled
    return {
      ...mail,
      messageCount: joined.messageCount,
      isUnread: joined.isUnread,
      isStarred: joined.isStarred,
      hasAttachments: joined.hasAttachments,
      categories: toCategories(categoryFolderIds, isImportant),
      bundled: bundled.length > 1 ? bundled.map((row) => row.mail) : [],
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
