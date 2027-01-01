import "server-only"
import {
  and,
  countDistinct,
  desc,
  eq,
  exists,
  inArray,
  max,
  not,
  or,
  sql,
  type SQL,
} from "drizzle-orm"
import { db } from "@/db"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"
import { mailSignal } from "@/db/mail-signal-schema"
import { snoozedThread } from "@/db/snoozed-thread-schema"
import type { MailCategory } from "@/lib/mail-categories"
import type { MailSection } from "@/lib/mail-sections"
import { BUNDLED_THREADS_MAX } from "@/modules/email/constants"
import {
  CATEGORY_FOLDERS,
  SORTED_CATEGORIES,
} from "@/modules/email/constants/categories"
import { countMailDrafts } from "./mail-drafts"
import { countNeededReplies, needsReply } from "./reply-needs"
import { hasReplyDraft } from "./reply-drafts"
import type { RelayFolder } from "./relay-folders"
import { countScheduledMails } from "./scheduled-mails"
import { countSnoozedThreads, isSnoozed, isSnoozeOf } from "./snoozed-threads"
import { bundleKey } from "./thread-bundles"
import {
  hasListedAttachment,
  hasThreadIn,
  isInFolder,
  matchesFilters,
  type ThreadFilters,
} from "./thread-filters"
import { matchesRules } from "./thread-rules"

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

type ThreadSection = MailSection | "everywhere" | "received"

type FolderRules = Pick<RelayFolder, "rules" | "matchesAnyRule">

export type ThreadScope = { userId: string } & (
  | { section: ThreadSection; folders: RelayFolder[] }
  | { folderId: string }
  | { folder: FolderRules }
)

const SECTION_FILTERS: Record<
  ThreadSection,
  ((userId: string, folders: RelayFolder[]) => SQL | undefined) | null
> = {
  inbox: (userId, folders) =>
    and(isInFolder(["inbox"]), staysInInbox(folders), not(isSnoozed(userId))),
  "needs-reply": needsReply,
  snoozed: (userId) => and(isInFolder(["inbox"]), isSnoozed(userId)),
  scheduled: null,
  starred: () => eq(mailMessage.isStarred, true),
  drafts: (userId) => or(isInFolder(["drafts"]), hasReplyDraft(userId)),
  sent: () => isInFolder(["sent"]),
  archive: () =>
    and(not(isInFolder(["sent", "drafts"])), not(hasThreadIn("inbox"))),
  spam: null,
  bin: null,
  everywhere: () => not(isInFolder(["drafts"])),
  received: isReceived,
}

function isReceived() {
  return and(
    not(isInFolder(["drafts"])),
    or(isInFolder(["inbox"]), not(isInFolder(["sent"])))
  )
}

function isTakenBy({ mailboxId, rules, matchesAnyRule }: RelayFolder) {
  return and(
    mailboxId ? eq(mailMessage.mailboxId, mailboxId) : undefined,
    matchesRules(rules, matchesAnyRule)
  )
}

function staysInInbox(folders: RelayFolder[]) {
  const isTaken = or(
    ...folders.filter(({ skipsInbox }) => skipsInbox).map(isTakenBy)
  )
  return isTaken && not(isTaken)
}

function belongsTo({ rules, matchesAnyRule }: FolderRules) {
  return and(isReceived(), matchesRules(rules, matchesAnyRule))
}

function toScopeFilter(scope: ThreadScope) {
  if ("folder" in scope) return belongsTo(scope.folder)
  if ("folderId" in scope) return isInFolderId(scope.folderId)
  return SECTION_FILTERS[scope.section]?.(scope.userId, scope.folders)
}

function toCategories(folderIds: string[], isImportant: boolean) {
  const sorted: MailCategory[] = SORTED_CATEGORIES.filter((category) =>
    CATEGORY_FOLDERS[category].some((id) => folderIds.includes(id))
  )
  return isImportant ? ["important" as const, ...sorted] : sorted
}

const UNJOINED_SECTIONS: ThreadSection[] = ["sent", "drafts", "needs-reply"]

function isJoined(scope: ThreadScope) {
  return !(
    "section" in scope &&
    UNJOINED_SECTIONS.includes(scope.section)
  )
}

function listedTime(scope: ThreadScope) {
  const section = "section" in scope ? scope.section : undefined
  if (section === "snoozed") return sql`${snoozedThread.wakesAt}`
  return section === "inbox"
    ? sql`greatest(${mailMessage.receivedAt}, ${snoozedThread.wakesAt})`
    : sql`${mailMessage.receivedAt}`
}

export async function listThreads(
  mailboxIds: string[],
  scope: ThreadScope,
  filters: ThreadFilters,
  limit: number
) {
  const scopeFilter = toScopeFilter(scope)
  if (mailboxIds.length === 0 || !scopeFilter) return []
  const listsSnoozed = "section" in scope && scope.section === "snoozed"

  const latest = db
    .selectDistinctOn([mailMessage.mailboxId, mailMessage.providerThreadId], {
      id: mailMessage.id,
      mailboxId: mailMessage.mailboxId,
      providerThreadId: mailMessage.providerThreadId,
      senderAddress: mailMessage.senderAddress,
      subject: mailMessage.subject,
      receivedAt: mailMessage.receivedAt,
      listedAt: listedTime(scope).as("listed_at"),
    })
    .from(mailMessage)
    .leftJoin(snoozedThread, isSnoozeOf(scope.userId, mailMessage))
    .where(
      and(
        inArray(mailMessage.mailboxId, mailboxIds),
        scopeFilter,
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
      listedAt: latest.listedAt,
      key: (listsSnoozed
        ? sql<string>`${bundleKey(latest)} || ' ' || ${latest.listedAt}`
        : isJoined(scope)
          ? bundleKey(latest)
          : sql<string>`${latest.providerThreadId}`
      ).as("bundle_key"),
    })
    .from(latest)
    .as("keyed")

  const listOrder = listsSnoozed
    ? sql`min(${keyed.listedAt}) asc`
    : sql`max(${keyed.listedAt}) desc`
  const bundles = db
    .select({
      position: sql<number>`row_number() over (order by ${listOrder})`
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
    .orderBy(listOrder)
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
      isInInbox:
        sql<boolean>`coalesce(bool_or(${mailFolder.kind} = 'inbox'), false)`.as(
          "any_inbox"
        ),
      wakesAt: max(snoozedThread.wakesAt).as("latest_wake"),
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
    .leftJoin(snoozedThread, isSnoozeOf(scope.userId, mailMessage))
    .where(
      and(
        eq(mailMessage.mailboxId, bundles.mailboxId),
        sql`${mailMessage.providerThreadId} = any(${bundles.threadIds})`
      )
    )
    .as("summary")

  const asking = db
    .select({
      id: sql<string>`${mailMessage.id}`.as("asking_id"),
      intent: mailSignal.intent,
      excerpt: mailSignal.excerpt,
    })
    .from(mailMessage)
    .leftJoin(mailSignal, eq(mailSignal.messageId, mailMessage.id))
    .where(
      and(
        eq(mailMessage.mailboxId, bundles.mailboxId),
        sql`${mailMessage.providerThreadId} = any(${bundles.threadIds})`,
        needsReply(scope.userId)
      )
    )
    .orderBy(desc(mailMessage.receivedAt))
    .limit(1)
    .as("asking")

  const rows = await db
    .select({
      position: bundles.position,
      messageCount: summary.messageCount,
      isUnread: summary.isUnread,
      isStarred: summary.isStarred,
      hasAttachments: summary.hasAttachments,
      isInInbox: summary.isInInbox,
      wakesAt: summary.wakesAt,
      isImportant: summary.isImportant,
      categoryFolderIds: summary.categoryFolderIds,
      askingId: asking.id,
      intent: asking.intent,
      excerpt: asking.excerpt,
      mail: {
        id: mailMessage.id,
        mailboxId: mailMessage.mailboxId,
        senderName: mailMessage.senderName,
        senderAddress: mailMessage.senderAddress,
        recipients: mailMessage.recipients,
        subject: mailMessage.subject,
        snippet: mailMessage.snippet,
        isUnread: mailMessage.isUnread,
        receivedAt: mailMessage.receivedAt,
        isProviderDraft: sql<boolean>`${isInFolder(["drafts"])}`,
        isSent: sql<boolean>`${isInFolder(["sent"])}`,
      },
    })
    .from(bundles)
    .innerJoinLateral(summary, sql`true`)
    .leftJoinLateral(asking, sql`true`)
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
      isInInbox: joined.isInInbox,
      wakesAt: joined.wakesAt,
      reply: joined.askingId
        ? { intent: joined.intent, excerpt: joined.excerpt }
        : undefined,
      categories: toCategories(categoryFolderIds, isImportant),
      bundled: bundled.length > 1 ? bundled.map((row) => row.mail) : [],
    }
  })
}

export async function countThreads(
  mailboxIds: string[],
  userId: string,
  folders: RelayFolder[]
) {
  const counts = new Map(
    mailboxIds.map((id) => [
      id,
      {
        inbox: 0,
        "needs-reply": 0,
        drafts: 0,
        snoozed: 0,
        scheduled: 0,
        unsent: 0,
      },
    ])
  )
  if (mailboxIds.length === 0) return counts

  const isUnreadInInbox = and(
    eq(mailFolder.kind, "inbox"),
    eq(mailMessage.isUnread, true),
    staysInInbox(folders),
    not(isSnoozed(userId))
  )
  const isDrafted = or(eq(mailFolder.kind, "drafts"), hasReplyDraft(userId))

  const countedThreads = db
    .select({
      mailboxId: mailMessage.mailboxId,
      inbox:
        sql<number>`count(distinct ${mailMessage.providerThreadId}) filter (where ${isUnreadInInbox})`.mapWith(
          Number
        ),
      drafts:
        sql<number>`count(distinct ${mailMessage.providerThreadId}) filter (where ${isDrafted})`.mapWith(
          Number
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
        inArray(mailMessage.mailboxId, mailboxIds),
        or(isUnreadInInbox, isDrafted)
      )
    )
    .groupBy(mailMessage.mailboxId)
  const [counted, mailDrafts, snoozed, scheduled, needed] = await Promise.all([
    countedThreads,
    countMailDrafts(userId, mailboxIds),
    countSnoozedThreads(userId, mailboxIds),
    countScheduledMails(userId, mailboxIds),
    countNeededReplies(userId, mailboxIds),
  ])
  for (const { mailboxId, inbox, drafts } of counted) {
    Object.assign(counts.get(mailboxId) ?? {}, { inbox, drafts })
  }
  for (const { mailboxId, total } of snoozed) {
    Object.assign(counts.get(mailboxId) ?? {}, { snoozed: total })
  }
  for (const { mailboxId, total } of needed) {
    Object.assign(counts.get(mailboxId) ?? {}, { "needs-reply": total })
  }
  for (const { mailboxId, total, failed } of scheduled) {
    Object.assign(counts.get(mailboxId) ?? {}, {
      scheduled: total,
      unsent: failed,
    })
  }
  for (const { mailboxId, total } of mailDrafts) {
    const counted = counts.get(mailboxId)
    if (counted) counted.drafts += total
  }
  return counts
}

export async function countFolderThreads(
  mailboxIds: string[],
  folders: RelayFolder[]
) {
  if (mailboxIds.length === 0 || folders.length === 0) {
    return new Map<string, number>()
  }

  const thread = sql`(${mailMessage.mailboxId}, ${mailMessage.providerThreadId})`
  const [counted] = await db
    .select(
      Object.fromEntries(
        folders.map((folder) => {
          const isCounted = and(
            belongsTo(folder),
            folder.mailboxId
              ? eq(mailMessage.mailboxId, folder.mailboxId)
              : undefined
          )
          return [
            folder.id,
            sql<number>`count(distinct ${thread}) filter (where ${isCounted})`.mapWith(
              Number
            ),
          ]
        })
      )
    )
    .from(mailMessage)
    .where(
      and(
        inArray(mailMessage.mailboxId, mailboxIds),
        eq(mailMessage.isUnread, true)
      )
    )
  return new Map<string, number>(Object.entries(counted))
}

export async function findFolderOutsideInbox(
  mailboxIds: string[],
  folders: RelayFolder[],
  messageId: string
) {
  const skipping = folders.filter(({ skipsInbox }) => skipsInbox)
  if (mailboxIds.length === 0 || skipping.length === 0) return undefined

  const [taken] = await db
    .select(
      Object.fromEntries(
        skipping.map((folder) => [folder.id, sql<boolean>`${isTakenBy(folder)}`])
      )
    )
    .from(mailMessage)
    .where(
      and(
        eq(mailMessage.id, messageId),
        inArray(mailMessage.mailboxId, mailboxIds)
      )
    )
  return taken && skipping.find(({ id }) => taken[id])
}
