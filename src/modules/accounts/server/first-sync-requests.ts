import "server-only"
import { generateId } from "better-auth"
import { subDays } from "date-fns"
import { and, desc, eq, inArray, isNull, lt, or } from "drizzle-orm"
import { db } from "@/db"
import { mailbox, syncRun } from "@/db/mailbox-schema"
import { errorCode } from "@/lib/error-code"
import {
  FIRST_SYNC_DAYS,
  SYNC_START_GRACE_MS,
} from "@/modules/accounts/constants"
import { startFirstSync } from "@/server/providers/background-tasks"
import {
  SYNCED_PROVIDERS,
  isSyncedProvider,
} from "@/server/providers/mailbox-source"
import type { MailboxActor } from "./mailboxes"
import { isActiveSyncRun } from "./sync-runs"

type ImportSettings = {
  name: string | null
  importsOlderMail: boolean
}

export function firstSyncStart() {
  return subDays(new Date(), FIRST_SYNC_DAYS)
}

export async function requestFirstSync(
  { userId, workspaceId }: MailboxActor,
  mailboxId: string,
  settings: ImportSettings
) {
  return db.transaction(async (tx) => {
    const [owned] = await tx
      .update(mailbox)
      .set(settings)
      .where(
        and(
          eq(mailbox.id, mailboxId),
          eq(mailbox.workspaceId, workspaceId),
          eq(mailbox.connectedBy, userId)
        )
      )
      .returning({ provider: mailbox.provider })
    if (!owned) return undefined

    await tx
      .insert(syncRun)
      .values({
        id: generateId(),
        workspaceId,
        mailboxId,
        status: "pending",
        phase: "prepare",
        startsFrom: firstSyncStart(),
      })
      .onConflictDoNothing()
    const [active] = await tx
      .select({ syncRunId: syncRun.id })
      .from(syncRun)
      .where(and(eq(syncRun.mailboxId, mailboxId), isActiveSyncRun))
    return { mailboxId, provider: owned.provider, ...active }
  })
}

export async function dispatchFirstSync({
  mailboxId,
  provider,
  syncRunId,
}: NonNullable<Awaited<ReturnType<typeof requestFirstSync>>>) {
  if (!isSyncedProvider(provider)) return
  try {
    await startFirstSync({ mailboxId, syncRunId }, syncRunId)
  } catch (error) {
    console.error("[accounts] First sync was not started", errorCode(error))
  }
}

export async function recoverFirstSyncs(now: Date) {
  const waiting = await db
    .select({ mailboxId: syncRun.mailboxId, syncRunId: syncRun.id })
    .from(syncRun)
    .innerJoin(mailbox, eq(mailbox.id, syncRun.mailboxId))
    .where(
      and(
        isActiveSyncRun,
        inArray(mailbox.provider, SYNCED_PROVIDERS),
        lt(syncRun.createdAt, new Date(now.getTime() - SYNC_START_GRACE_MS)),
        or(isNull(syncRun.leaseExpiresAt), lt(syncRun.leaseExpiresAt, now))
      )
    )

  const hour = now.toISOString().slice(0, 13)
  for (const run of waiting) {
    await startFirstSync(run, `${run.syncRunId}:${hour}`)
  }
  return waiting.length
}

export async function getFirstSync(
  { userId, workspaceId }: MailboxActor,
  mailboxId: string
) {
  const [latest] = await db
    .select({
      provider: mailbox.provider,
      address: mailbox.address,
      name: mailbox.name,
      importsOlderMail: mailbox.importsOlderMail,
      mailboxStatus: mailbox.status,
      status: syncRun.status,
      phase: syncRun.phase,
      copiedMessages: syncRun.copiedMessages,
      totalMessages: syncRun.totalMessages,
      readyAt: syncRun.readyAt,
    })
    .from(syncRun)
    .innerJoin(mailbox, eq(mailbox.id, syncRun.mailboxId))
    .where(
      and(
        eq(syncRun.mailboxId, mailboxId),
        eq(mailbox.workspaceId, workspaceId),
        eq(mailbox.connectedBy, userId)
      )
    )
    .orderBy(desc(syncRun.createdAt))
    .limit(1)
  return latest && { ...latest, isSupported: isSyncedProvider(latest.provider) }
}
