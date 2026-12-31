import "server-only"
import { and, eq, inArray, isNull, lt, or, sql } from "drizzle-orm"
import { db, type DatabaseTransaction } from "@/db"
import { mailbox, syncRun } from "@/db/mailbox-schema"
import { CodedError } from "@/lib/error-code"
import { SYNC_LEASE_MS } from "@/modules/accounts/constants"

type SyncProgress = Partial<
  Pick<
    typeof syncRun.$inferInsert,
    | "phase"
    | "changesCursor"
    | "pageToken"
    | "copiedMessages"
    | "totalMessages"
    | "startedAt"
    | "readyAt"
  >
>

type SyncRunLease = {
  id: string
  mailboxId: string
  leaseHolder: string
}

export type ClaimedSyncRun = NonNullable<
  Awaited<ReturnType<typeof claimSyncRun>>
>

const ACCESS_LOST_CODE = "access_lost"

export const isActiveSyncRun = inArray(syncRun.status, ["pending", "running"])

function nextLeaseExpiry() {
  return new Date(Date.now() + SYNC_LEASE_MS)
}

function isHeldBy({ id, leaseHolder }: Pick<SyncRunLease, "id" | "leaseHolder">) {
  return and(
    eq(syncRun.id, id),
    eq(syncRun.leaseHolder, leaseHolder),
    eq(syncRun.status, "running")
  )
}

export async function claimSyncRun(syncRunId: string, leaseHolder: string) {
  const [claimed] = await db
    .update(syncRun)
    .set({
      status: "running",
      leaseHolder,
      leaseExpiresAt: nextLeaseExpiry(),
    })
    .from(mailbox)
    .where(
      and(
        eq(syncRun.id, syncRunId),
        eq(mailbox.id, syncRun.mailboxId),
        isActiveSyncRun,
        or(
          eq(syncRun.leaseHolder, leaseHolder),
          isNull(syncRun.leaseExpiresAt),
          lt(syncRun.leaseExpiresAt, new Date())
        )
      )
    )
    .returning({
      id: syncRun.id,
      workspaceId: syncRun.workspaceId,
      mailboxId: syncRun.mailboxId,
      phase: syncRun.phase,
      startsFrom: syncRun.startsFrom,
      changesCursor: syncRun.changesCursor,
      pageToken: syncRun.pageToken,
      copiedMessages: syncRun.copiedMessages,
      startedAt: syncRun.startedAt,
      readyAt: syncRun.readyAt,
      provider: mailbox.provider,
      importsOlderMail: mailbox.importsOlderMail,
    })
  return claimed && { ...claimed, leaseHolder }
}

export async function saveSyncProgress(
  tx: DatabaseTransaction,
  lease: SyncRunLease,
  progress: SyncProgress
) {
  const saved = await tx
    .update(syncRun)
    .set({ ...progress, leaseExpiresAt: nextLeaseExpiry() })
    .where(isHeldBy(lease))
    .returning({ id: syncRun.id })
  if (saved.length === 0) throw new CodedError("sync_lease_lost")
}

export async function completeSyncRun(
  tx: DatabaseTransaction,
  lease: SyncRunLease,
  syncCursor: string | null
) {
  const completed = await tx
    .update(syncRun)
    .set({
      status: "completed",
      pageToken: null,
      leaseExpiresAt: null,
      finishedAt: new Date(),
    })
    .where(isHeldBy(lease))
    .returning({ id: syncRun.id })
  if (completed.length === 0) throw new CodedError("sync_lease_lost")
  await tx
    .update(mailbox)
    .set({ syncCursor: sql`coalesce(${mailbox.syncCursor}, ${syncCursor})` })
    .where(eq(mailbox.id, lease.mailboxId))
}

export async function announceMail(tx: DatabaseTransaction, mailboxId: string) {
  await tx
    .update(mailbox)
    .set({ mailChangedAt: new Date() })
    .where(eq(mailbox.id, mailboxId))
}

export async function startMailChecks(
  tx: DatabaseTransaction,
  mailboxId: string,
  syncCursor: string
) {
  await tx
    .update(mailbox)
    .set({ syncCursor, nextCheckAt: null, mailChangedAt: new Date() })
    .where(eq(mailbox.id, mailboxId))
}

export async function failSyncRun(
  lease: Pick<SyncRunLease, "id" | "leaseHolder">,
  errorCode: string
) {
  await db
    .update(syncRun)
    .set({
      status: "failed",
      errorCode,
      leaseExpiresAt: null,
      finishedAt: new Date(),
    })
    .where(isHeldBy(lease))
}

export async function markAccessLost(mailboxId: string) {
  await db
    .update(mailbox)
    .set({ status: "access-lost" })
    .where(eq(mailbox.id, mailboxId))
}

export async function loseMailAccess(lease: SyncRunLease) {
  await markAccessLost(lease.mailboxId)
  await failSyncRun(lease, ACCESS_LOST_CODE)
}
