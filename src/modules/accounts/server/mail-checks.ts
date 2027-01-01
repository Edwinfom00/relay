import "server-only"
import { generateId } from "better-auth"
import {
  and,
  eq,
  inArray,
  isNotNull,
  isNull,
  lte,
  max,
  or,
  sql,
} from "drizzle-orm"
import { db, type DatabaseTransaction } from "@/db"
import { mailbox, mailboxPermission, syncRun } from "@/db/mailbox-schema"
import {
  MAIL_CHECK_BATCH_SIZE,
  MAIL_CHECK_INTERVAL_MS,
  MAIL_CHECK_LEASE_MS,
  MAIL_CHECK_RETRY_MS,
  type MailCheckOutcome,
} from "@/modules/accounts/constants"
import { SYNCED_PROVIDERS } from "@/server/providers/mailbox-source"
import { firstSyncStart } from "./first-sync-requests"
import type { MailboxActor } from "./mailboxes"

export type DueMailbox = Awaited<ReturnType<typeof claimDueMailboxes>>[number]

type MailCheckPass = {
  startedAt: Date
  dueBefore: Date
  mailboxId?: string
}

type MailCheckResult = {
  cursor: string
  hasChanged: boolean
}

function isClaimed({ mailboxId, cursor, leaseExpiresAt }: DueMailbox) {
  return and(
    eq(mailbox.id, mailboxId),
    eq(mailbox.syncCursor, cursor),
    eq(mailbox.nextCheckAt, leaseExpiresAt)
  )
}

export async function claimDueMailboxes({
  startedAt,
  dueBefore,
  mailboxId,
}: MailCheckPass) {
  const leaseExpiresAt = new Date(Date.now() + MAIL_CHECK_LEASE_MS)
  const due = db
    .select({ id: mailbox.id })
    .from(mailbox)
    .where(
      and(
        mailboxId ? eq(mailbox.id, mailboxId) : undefined,
        eq(mailbox.status, "active"),
        isNotNull(mailbox.syncCursor),
        inArray(mailbox.provider, SYNCED_PROVIDERS),
        or(isNull(mailbox.nextCheckAt), lte(mailbox.nextCheckAt, dueBefore))
      )
    )
    .orderBy(sql`${mailbox.nextCheckAt} asc nulls first`)
    .limit(MAIL_CHECK_BATCH_SIZE)
    .for("update", { skipLocked: true })

  const claimed = await db
    .update(mailbox)
    .set({ nextCheckAt: leaseExpiresAt })
    .where(inArray(mailbox.id, due))
    .returning({
      mailboxId: mailbox.id,
      workspaceId: mailbox.workspaceId,
      provider: mailbox.provider,
      importsOlderMail: mailbox.importsOlderMail,
      cursor: mailbox.syncCursor,
    })
  return claimed.flatMap(({ cursor, ...owner }) =>
    cursor ? [{ ...owner, cursor, leaseExpiresAt, startedAt }] : []
  )
}

export async function saveMailCheck(
  tx: DatabaseTransaction,
  due: DueMailbox,
  { cursor, hasChanged }: MailCheckResult
) {
  const saved = await tx
    .update(mailbox)
    .set({
      syncCursor: cursor,
      nextCheckAt: new Date(due.startedAt.getTime() + MAIL_CHECK_INTERVAL_MS),
      ...(hasChanged && { mailChangedAt: new Date() }),
    })
    .where(isClaimed(due))
    .returning({ id: mailbox.id })
  return saved.length > 0
}

export async function retryMailCheckSoon(due: DueMailbox) {
  await db
    .update(mailbox)
    .set({ nextCheckAt: new Date(Date.now() + MAIL_CHECK_RETRY_MS) })
    .where(isClaimed(due))
}

export async function requestResync(due: DueMailbox) {
  await db.transaction(async (tx) => {
    const cleared = await tx
      .update(mailbox)
      .set({ syncCursor: null, nextCheckAt: null })
      .where(isClaimed(due))
      .returning({ id: mailbox.id })
    if (cleared.length === 0) return

    await tx
      .insert(syncRun)
      .values({
        id: generateId(),
        workspaceId: due.workspaceId,
        mailboxId: due.mailboxId,
        status: "pending",
        phase: "prepare",
        startsFrom: firstSyncStart(),
      })
      .onConflictDoNothing()
  })
}

export async function getMailCheckOutcome(
  mailboxId: string
): Promise<MailCheckOutcome> {
  const [checked] = await db
    .select({
      status: mailbox.status,
      cursor: mailbox.syncCursor,
      nextCheckAt: mailbox.nextCheckAt,
    })
    .from(mailbox)
    .where(eq(mailbox.id, mailboxId))
  if (checked?.status === "access-lost") return "accessLost"
  if (!checked?.cursor) return "notReady"

  const latestSchedule = new Date(Date.now() + MAIL_CHECK_INTERVAL_MS)
  return checked.nextCheckAt && checked.nextCheckAt > latestSchedule
    ? "postponed"
    : "upToDate"
}

export async function getLastMailChange({ userId, workspaceId }: MailboxActor) {
  const [latest] = await db
    .select({ changedAt: max(mailbox.mailChangedAt) })
    .from(mailbox)
    .innerJoin(mailboxPermission, eq(mailboxPermission.mailboxId, mailbox.id))
    .where(
      and(
        eq(mailbox.workspaceId, workspaceId),
        eq(mailboxPermission.userId, userId),
        eq(mailboxPermission.action, "read")
      )
    )
  return latest?.changedAt?.getTime() ?? 0
}
