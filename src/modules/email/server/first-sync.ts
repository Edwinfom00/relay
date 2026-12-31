import "server-only"
import { db } from "@/db"
import { CodedError, errorCode } from "@/lib/error-code"
import {
  announceMail,
  claimSyncRun,
  completeSyncRun,
  loseMailAccess,
  openMailAccess,
  saveSyncProgress,
  startMailChecks,
  type ClaimedSyncRun,
} from "@/modules/accounts/server"
import type { SyncStep } from "@/modules/email/@types"
import {
  CHANGES_PAUSE_MS,
  OLDER_PAGE_SIZE,
  OLDER_PAUSE_MS,
  READY_MESSAGES,
  RECENT_PAGE_SIZE,
  RECENT_PAUSE_MS,
  STALL_PAUSE_MS,
} from "@/modules/email/constants"
import {
  getMailboxSource,
  SourceRefusal,
  type MailboxSource,
  type SourceDetail,
  type SourceRange,
} from "@/server/providers/mailbox-source"
import { readChanges, storeChanges } from "./changes"
import {
  findSyncedIds,
  removeUnseenMessages,
  storeMessages,
} from "./messages"

type SyncContext = {
  run: ClaimedSyncRun
  source: MailboxSource
  accessToken: string
}

const FINISHED: SyncStep = { status: "finished" }

function requireStart({ startedAt }: ClaimedSyncRun) {
  if (!startedAt) throw new CodedError("sync_run_not_prepared")
  return startedAt
}

async function restart(run: ClaimedSyncRun) {
  await db.transaction((tx) =>
    saveSyncProgress(tx, run, {
      phase: "prepare",
      pageToken: null,
      changesCursor: null,
      copiedMessages: 0,
    })
  )
}

async function prepare({
  run,
  source,
  accessToken,
}: SyncContext): Promise<SyncStep> {
  const changesCursor = await source.readCursor(accessToken)
  const totalMessages = await source.countMessages(accessToken, {
    after: run.startsFrom,
  })
  await db.transaction((tx) =>
    saveSyncProgress(tx, run, {
      phase: "recent",
      changesCursor,
      pageToken: null,
      copiedMessages: 0,
      totalMessages,
      startedAt: new Date(),
    })
  )
  return { status: "advanced", pauseMs: 0 }
}

async function readPage(
  { run, source, accessToken }: SyncContext,
  range: SourceRange,
  detail: SourceDetail,
  limit: number
) {
  const [folders, page] = await Promise.all([
    source.listFolders(accessToken),
    source.listMessages(accessToken, {
      range,
      pageToken: run.pageToken,
      limit,
    }),
  ])
  const synced = await findSyncedIds(
    run.mailboxId,
    page.ids,
    requireStart(run)
  )
  const messages = await source.readMessages(
    accessToken,
    page.ids.filter((id) => !synced.has(id)),
    detail
  )
  return {
    batch: {
      detail,
      folders,
      messages: messages.filter(({ isDiscarded }) => !isDiscarded),
    },
    listedMessages: page.ids.length,
    nextPageToken: page.nextPageToken,
  }
}

async function copyRecent(context: SyncContext): Promise<SyncStep> {
  const { run } = context
  const { batch, listedMessages, nextPageToken } = await readPage(
    context,
    { after: run.startsFrom },
    "full",
    RECENT_PAGE_SIZE
  )
  const copiedMessages = run.copiedMessages + listedMessages
  const isReady = copiedMessages >= READY_MESSAGES || !nextPageToken

  await db.transaction(async (tx) => {
    await saveSyncProgress(tx, run, {
      phase: nextPageToken ? "recent" : "changes",
      pageToken: nextPageToken,
      copiedMessages,
      readyAt: run.readyAt ?? (isReady ? new Date() : null),
    })
    await storeMessages(tx, run, batch)
    if (isReady && !run.readyAt) await announceMail(tx, run.mailboxId)
  })
  return { status: "advanced", pauseMs: isReady ? RECENT_PAUSE_MS : 0 }
}

async function copyChanges({
  run,
  source,
  accessToken,
}: SyncContext): Promise<SyncStep> {
  if (!run.changesCursor) throw new CodedError("sync_cursor_missing")
  const startedAt = requireStart(run)
  const changes = await readChanges({
    mailboxId: run.mailboxId,
    source,
    accessToken,
    cursor: run.changesCursor,
    keepsFrom: run.startsFrom,
    knownSince: startedAt,
  })
  const isDone = !changes.hasMore && !run.importsOlderMail

  await db.transaction(async (tx) => {
    await saveSyncProgress(tx, run, {
      phase: changes.hasMore ? "changes" : "older",
      changesCursor: changes.cursor,
    })
    if (!changes.hasMore) {
      await startMailChecks(tx, run.mailboxId, changes.cursor)
    }
    if (isDone) await completeSyncRun(tx, run, changes.cursor)
    await storeChanges(tx, run, changes)
    if (isDone) await removeUnseenMessages(tx, run.mailboxId, startedAt)
  })
  return isDone ? FINISHED : { status: "advanced", pauseMs: CHANGES_PAUSE_MS }
}

async function copyOlder(context: SyncContext): Promise<SyncStep> {
  const { run } = context
  const { batch, nextPageToken } = await readPage(
    context,
    { before: run.startsFrom },
    "details",
    OLDER_PAGE_SIZE
  )

  await db.transaction(async (tx) => {
    await saveSyncProgress(tx, run, { pageToken: nextPageToken })
    if (!nextPageToken) await completeSyncRun(tx, run, run.changesCursor)
    await storeMessages(tx, run, batch)
    if (!nextPageToken) {
      await removeUnseenMessages(tx, run.mailboxId, requireStart(run))
    }
  })
  return nextPageToken
    ? { status: "advanced", pauseMs: OLDER_PAUSE_MS }
    : FINISHED
}

const PHASES = {
  prepare,
  recent: copyRecent,
  changes: copyChanges,
  older: copyOlder,
} satisfies Record<
  ClaimedSyncRun["phase"],
  (context: SyncContext) => Promise<SyncStep>
>

async function recoverFrom(
  { reason, code }: SourceRefusal,
  run: ClaimedSyncRun
): Promise<SyncStep> {
  if (reason === "throttled" || reason === "unavailable") {
    return { status: "stalled", pauseMs: STALL_PAUSE_MS, reason: code }
  }
  if (reason === "unauthorized") {
    const access = await openMailAccess({ ...run, mustRenew: true })
    if (access.status === "lost") {
      await loseMailAccess(run)
      return FINISHED
    }
  }
  if (reason === "cursor-expired" || reason === "page-expired") {
    await restart(run)
  }
  return { status: "stalled", pauseMs: 0, reason: code }
}

async function takeStep(run: ClaimedSyncRun): Promise<SyncStep> {
  const access = await openMailAccess(run)
  if (access.status === "lost") {
    await loseMailAccess(run)
    return FINISHED
  }

  try {
    return await PHASES[run.phase]({
      run,
      source: getMailboxSource(run.provider),
      accessToken: access.accessToken,
    })
  } catch (error) {
    if (error instanceof SourceRefusal) return recoverFrom(error, run)
    throw error
  }
}

export async function advanceFirstSync(
  syncRunId: string,
  leaseHolder: string
): Promise<SyncStep> {
  try {
    const run = await claimSyncRun(syncRunId, leaseHolder)
    return run ? await takeStep(run) : FINISHED
  } catch (error) {
    throw new CodedError(errorCode(error))
  }
}
