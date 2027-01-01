import "server-only"
import { subDays } from "date-fns"
import {
  and,
  countDistinct,
  eq,
  exists,
  gt,
  gte,
  inArray,
  isNotNull,
  max,
  ne,
  not,
  or,
  sql,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"
import { mailSignal, replyDecision } from "@/db/mail-signal-schema"
import { mailbox } from "@/db/mailbox-schema"
import { scheduledMail } from "@/db/scheduled-mail-schema"
import { CATEGORY_FOLDERS } from "@/modules/email/constants/categories"
import { REPLY_WINDOW_DAYS } from "@/modules/email/constants/reply-needs"
import {
  findInboxThreads,
  isSnoozed,
  type SnoozedMail,
  type ThreadOwner,
} from "./snoozed-threads"
import { hasThreadIn, isInCategoryFolder, isInFolder } from "./thread-filters"

const later = alias(mailMessage, "later")

function isLaterIn(kind: "sent" | "drafts") {
  return exists(
    db
      .select({ id: mailFolder.id })
      .from(mailMessageFolder)
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(eq(mailMessageFolder.messageId, later.id), eq(mailFolder.kind, kind))
      )
  )
}

function isDecided(userId: string, needsReply: boolean) {
  const sentSince = db
    .select({ id: later.id })
    .from(later)
    .where(
      and(
        eq(later.mailboxId, mailMessage.mailboxId),
        eq(later.providerThreadId, mailMessage.providerThreadId),
        gt(later.receivedAt, replyDecision.coversUntil),
        isLaterIn("sent")
      )
    )
  return exists(
    db
      .select({ needsReply: replyDecision.needsReply })
      .from(replyDecision)
      .where(
        and(
          eq(replyDecision.userId, userId),
          eq(replyDecision.mailboxId, mailMessage.mailboxId),
          eq(replyDecision.providerThreadId, mailMessage.providerThreadId),
          eq(replyDecision.needsReply, needsReply),
          gte(replyDecision.coversUntil, mailMessage.receivedAt),
          needsReply ? not(exists(sentSince)) : undefined
        )
      )
  )
}

function asksForReply() {
  return exists(
    db
      .select({ id: mailSignal.messageId })
      .from(mailSignal)
      .where(
        and(
          eq(mailSignal.messageId, mailMessage.id),
          isNotNull(mailSignal.intent)
        )
      )
  )
}

function isOnlyCopied() {
  const contact = sql`jsonb_build_array(jsonb_build_object('address', lower(${mailbox.address})))`
  return exists(
    db
      .select({ id: mailbox.id })
      .from(mailbox)
      .where(
        and(
          eq(mailbox.id, mailMessage.mailboxId),
          sql`${mailMessage.recipients} -> 'cc' @> ${contact}`,
          sql`not (${mailMessage.recipients} -> 'to' @> ${contact})`
        )
      )
  )
}

function isAnswered() {
  return exists(
    db
      .select({ id: later.id })
      .from(later)
      .where(
        and(
          eq(later.mailboxId, mailMessage.mailboxId),
          eq(later.providerThreadId, mailMessage.providerThreadId),
          gt(later.receivedAt, mailMessage.receivedAt),
          ne(
            sql`lower(${later.senderAddress})`,
            sql`lower(${mailMessage.senderAddress})`
          ),
          not(isLaterIn("drafts"))
        )
      )
  )
}

function hasScheduledAnswer(userId: string) {
  return exists(
    db
      .select({ id: scheduledMail.id })
      .from(scheduledMail)
      .where(
        and(
          eq(scheduledMail.answeredId, mailMessage.id),
          eq(scheduledMail.userId, userId),
          ne(scheduledMail.mode, "forward"),
          ne(scheduledMail.status, "failed")
        )
      )
  )
}

export function needsReply(userId: string) {
  return and(
    isInFolder(["inbox"]),
    not(isInFolder(["sent", "drafts"])),
    or(
      isDecided(userId, true),
      and(
        gte(mailMessage.receivedAt, subDays(new Date(), REPLY_WINDOW_DAYS)),
        asksForReply(),
        not(isDecided(userId, false)),
        not(isInCategoryFolder(Object.values(CATEGORY_FOLDERS).flat())),
        or(not(isOnlyCopied()), hasThreadIn("sent")),
        not(isAnswered())
      )
    ),
    not(hasScheduledAnswer(userId)),
    not(isSnoozed(userId))
  )
}

export async function countNeededReplies(
  userId: string,
  mailboxIds: string[]
) {
  if (mailboxIds.length === 0) return []
  return db
    .select({
      mailboxId: mailMessage.mailboxId,
      total: countDistinct(mailMessage.providerThreadId),
    })
    .from(mailMessage)
    .where(and(inArray(mailMessage.mailboxId, mailboxIds), needsReply(userId)))
    .groupBy(mailMessage.mailboxId)
}

export async function decideReplies(
  owner: ThreadOwner,
  mails: SnoozedMail[],
  isNeeded: boolean
) {
  const threads = await findInboxThreads(owner, mails)
  if (threads.length === 0) return 0

  const isChosen = or(
    ...threads.map(({ mailboxId, providerThreadId }) =>
      and(
        eq(mailMessage.mailboxId, mailboxId),
        eq(mailMessage.providerThreadId, providerThreadId)
      )
    )
  )
  const newest = await db
    .select({
      workspaceId: mailMessage.workspaceId,
      mailboxId: mailMessage.mailboxId,
      providerThreadId: mailMessage.providerThreadId,
      coversUntil: max(mailMessage.receivedAt),
    })
    .from(mailMessage)
    .where(isChosen)
    .groupBy(
      mailMessage.workspaceId,
      mailMessage.mailboxId,
      mailMessage.providerThreadId
    )
  const decisions = newest.flatMap(({ coversUntil, ...thread }) =>
    coversUntil
      ? { ...thread, coversUntil, userId: owner.userId, needsReply: isNeeded }
      : []
  )
  if (decisions.length === 0) return 0

  await db
    .insert(replyDecision)
    .values(decisions)
    .onConflictDoUpdate({
      target: [
        replyDecision.userId,
        replyDecision.mailboxId,
        replyDecision.providerThreadId,
      ],
      set: {
        needsReply: isNeeded,
        coversUntil: sql`excluded.covers_until`,
        createdAt: new Date(),
      },
    })
  return decisions.length
}
