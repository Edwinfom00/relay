import "server-only"
import {
  and,
  countDistinct,
  eq,
  exists,
  gt,
  inArray,
  isNull,
  lte,
  max,
  or,
  sql,
  type AnyColumn,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db, type DatabaseTransaction } from "@/db"
import { mailMessage } from "@/db/mail-schema"
import { snoozedThread } from "@/db/snoozed-thread-schema"
import { errorCode } from "@/lib/error-code"
import type { MailboxActor } from "@/modules/accounts/server"
import { WAKE_NOTICE_MAX_DELAY_MS } from "@/modules/email/constants/scheduling"
import { notifyWokenMail } from "@/modules/notifications/server"
import { bundleKey } from "./thread-bundles"
import { isInFolder } from "./thread-filters"

export type ThreadOwner = {
  userId: string
  mailboxIds: string[]
}

export type SnoozedMail = {
  id: string
  isBundle: boolean
}

type ThreadOfMessage = Record<"mailboxId" | "providerThreadId", AnyColumn>

const chosen = alias(mailMessage, "chosen")

export function isSnoozeOf(userId: string, message: ThreadOfMessage) {
  return and(
    eq(snoozedThread.userId, userId),
    eq(snoozedThread.mailboxId, message.mailboxId),
    eq(snoozedThread.providerThreadId, message.providerThreadId)
  )
}

export function isSnoozed(userId: string) {
  return exists(
    db
      .select({ wakesAt: snoozedThread.wakesAt })
      .from(snoozedThread)
      .where(
        and(
          isSnoozeOf(userId, mailMessage),
          gt(snoozedThread.wakesAt, new Date())
        )
      )
  )
}

function waitingUntil(userId: string, message: ThreadOfMessage) {
  return db
    .select({ wakesAt: snoozedThread.wakesAt })
    .from(snoozedThread)
    .where(
      and(isSnoozeOf(userId, message), gt(snoozedThread.wakesAt, new Date()))
    )
}

export async function findInboxThreads(
  { userId, mailboxIds }: ThreadOwner,
  mails: SnoozedMail[]
) {
  if (mailboxIds.length === 0 || mails.length === 0) return []
  const bundledIds = mails.filter(({ isBundle }) => isBundle).map(({ id }) => id)
  const isSameBundle =
    bundledIds.length > 0
      ? and(
          inArray(chosen.id, bundledIds),
          sql`lower(${mailMessage.senderAddress}) = lower(${chosen.senderAddress})`,
          sql`${bundleKey(mailMessage)} = ${bundleKey(chosen)}`,
          sql`(${waitingUntil(userId, mailMessage)}) is not distinct from (${waitingUntil(userId, chosen)})`
        )
      : undefined

  return db
    .selectDistinct({
      workspaceId: mailMessage.workspaceId,
      mailboxId: mailMessage.mailboxId,
      providerThreadId: mailMessage.providerThreadId,
    })
    .from(chosen)
    .innerJoin(
      mailMessage,
      and(
        eq(mailMessage.mailboxId, chosen.mailboxId),
        or(
          eq(mailMessage.providerThreadId, chosen.providerThreadId),
          isSameBundle
        )
      )
    )
    .where(
      and(
        inArray(
          chosen.id,
          mails.map(({ id }) => id)
        ),
        inArray(chosen.mailboxId, mailboxIds),
        isInFolder(["inbox"])
      )
    )
}

export async function snoozeThreads(
  owner: ThreadOwner,
  mails: SnoozedMail[],
  wakesAt: Date
) {
  const threads = await findInboxThreads(owner, mails)
  if (threads.length === 0) return 0

  await db
    .insert(snoozedThread)
    .values(
      threads.map((thread) => ({ ...thread, userId: owner.userId, wakesAt }))
    )
    .onConflictDoUpdate({
      target: [
        snoozedThread.userId,
        snoozedThread.mailboxId,
        snoozedThread.providerThreadId,
      ],
      set: { wakesAt, announcedAt: null, createdAt: new Date() },
    })
  return threads.length
}

export async function wakeThreads(owner: ThreadOwner, mails: SnoozedMail[]) {
  const threads = await findInboxThreads(owner, mails)
  if (threads.length === 0) return

  const mailboxIds = [...new Set(threads.map(({ mailboxId }) => mailboxId))]
  await db.delete(snoozedThread).where(
    and(
      eq(snoozedThread.userId, owner.userId),
      or(
        ...mailboxIds.map((mailboxId) =>
          and(
            eq(snoozedThread.mailboxId, mailboxId),
            inArray(
              snoozedThread.providerThreadId,
              threads
                .filter((thread) => thread.mailboxId === mailboxId)
                .map(({ providerThreadId }) => providerThreadId)
            )
          )
        )
      )
    )
  )
}

export async function wakeAnsweredThreads(
  tx: DatabaseTransaction,
  mailboxId: string,
  arrivedIds: string[]
) {
  if (arrivedIds.length === 0) return
  await tx.delete(snoozedThread).where(
    and(
      eq(snoozedThread.mailboxId, mailboxId),
      inArray(
        snoozedThread.providerThreadId,
        tx
          .select({ id: mailMessage.providerThreadId })
          .from(mailMessage)
          .where(
            and(
              eq(mailMessage.mailboxId, mailboxId),
              inArray(mailMessage.providerMessageId, arrivedIds)
            )
          )
      )
    )
  )
}

export async function countSnoozedThreads(
  userId: string,
  mailboxIds: string[]
) {
  if (mailboxIds.length === 0) return []
  return db
    .select({
      mailboxId: snoozedThread.mailboxId,
      total: countDistinct(snoozedThread.providerThreadId),
    })
    .from(snoozedThread)
    .innerJoin(mailMessage, isSnoozeOf(userId, mailMessage))
    .where(
      and(
        inArray(snoozedThread.mailboxId, mailboxIds),
        gt(snoozedThread.wakesAt, new Date()),
        isInFolder(["inbox"])
      )
    )
    .groupBy(snoozedThread.mailboxId)
}

export async function isMailSnoozed(
  { userId, mailboxIds }: ThreadOwner,
  messageId: string
) {
  if (mailboxIds.length === 0) return false
  const [mail] = await db
    .select({ id: mailMessage.id })
    .from(mailMessage)
    .where(
      and(
        eq(mailMessage.id, messageId),
        inArray(mailMessage.mailboxId, mailboxIds),
        isSnoozed(userId)
      )
    )
  return !!mail
}

export async function getLastWake({ userId, workspaceId }: MailboxActor) {
  const [latest] = await db
    .select({ wokenAt: max(snoozedThread.wakesAt) })
    .from(snoozedThread)
    .where(
      and(
        eq(snoozedThread.userId, userId),
        eq(snoozedThread.workspaceId, workspaceId),
        lte(snoozedThread.wakesAt, new Date())
      )
    )
  return latest?.wokenAt?.getTime() ?? 0
}

export async function announceWokenThreads() {
  const now = new Date()
  const woken = await db
    .update(snoozedThread)
    .set({ announcedAt: now })
    .where(
      and(isNull(snoozedThread.announcedAt), lte(snoozedThread.wakesAt, now))
    )
    .returning({
      userId: snoozedThread.userId,
      mailboxId: snoozedThread.mailboxId,
      providerThreadId: snoozedThread.providerThreadId,
      wakesAt: snoozedThread.wakesAt,
    })

  const noticesFrom = new Date(now.getTime() - WAKE_NOTICE_MAX_DELAY_MS)
  const notices = new Map<
    string,
    { userId: string; mailboxId: string; threadIds: string[] }
  >()
  for (const { userId, mailboxId, providerThreadId, wakesAt } of woken) {
    if (wakesAt < noticesFrom) continue
    const key = `${userId} ${mailboxId}`
    const notice = notices.get(key) ?? { userId, mailboxId, threadIds: [] }
    notice.threadIds.push(providerThreadId)
    notices.set(key, notice)
  }
  await Promise.all(
    [...notices.values()].map((notice) =>
      notifyWokenMail(notice).catch((error) =>
        console.warn("[email] Woken mail was not announced", errorCode(error))
      )
    )
  )
}
