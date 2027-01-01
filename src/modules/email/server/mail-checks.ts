import "server-only"
import { db } from "@/db"
import { errorCode } from "@/lib/error-code"
import {
  MAIL_CHECK_INTERVAL_MS,
  MANUAL_CHECK_GAP_MS,
} from "@/modules/accounts/constants"
import {
  claimDueMailboxes,
  firstSyncStart,
  getMailCheckOutcome,
  markAccessLost,
  openMailAccess,
  requestResync,
  retryMailCheckSoon,
  saveMailCheck,
  type DueMailbox,
} from "@/modules/accounts/server"
import { notifyNewMail } from "@/modules/notifications/server"
import { ClientRefusal } from "@/server/providers/mailbox-oauth"
import {
  getMailboxSource,
  SourceRefusal,
} from "@/server/providers/mailbox-source"
import { readChanges, storeChanges } from "./changes"
import { wakeAnsweredThreads } from "./snoozed-threads"

const ALWAYS = new Date(0)

async function copyNewMail(due: DueMailbox, mustRenew: boolean) {
  const access = await openMailAccess({ ...due, mustRenew })
  if (access.status === "lost") {
    await markAccessLost(due.mailboxId)
    return 0
  }

  const changes = await readChanges({
    mailboxId: due.mailboxId,
    source: getMailboxSource(due.provider),
    accessToken: access.accessToken,
    cursor: due.cursor,
    keepsFrom: due.importsOlderMail ? ALWAYS : firstSyncStart(),
    knownSince: ALWAYS,
  })
  const hasChanged =
    changes.messages.length > 0 || changes.removedIds.length > 0

  const isStored = await db.transaction(async (tx) => {
    const isSaved = await saveMailCheck(tx, due, {
      cursor: changes.cursor,
      hasChanged,
    })
    if (isSaved && hasChanged) {
      await storeChanges(tx, due, changes)
      await wakeAnsweredThreads(tx, due.mailboxId, changes.arrivedIds)
    }
    return isSaved
  })
  if (!isStored) return 0

  void notifyNewMail(due.mailboxId, changes.arrivedIds)
  return changes.arrivedIds.length
}

async function checkMailbox(due: DueMailbox) {
  try {
    return await copyNewMail(due, false)
  } catch (error) {
    if (error instanceof ClientRefusal) await retryMailCheckSoon(due)
    if (!(error instanceof SourceRefusal)) throw error
    if (error.reason === "cursor-expired") {
      await requestResync(due)
      return 0
    }
    if (error.reason === "unauthorized") return copyNewMail(due, true)
    if (error.reason === "unavailable") await retryMailCheckSoon(due)
    throw error
  }
}

async function checkSafely(due: DueMailbox) {
  try {
    return await checkMailbox(due)
  } catch (error) {
    console.warn("[email] Mail check was postponed", errorCode(error))
    return 0
  }
}

async function runPass(pass: Parameters<typeof claimDueMailboxes>[0]) {
  let newMessages = 0
  let due = await claimDueMailboxes(pass)
  while (due.length > 0) {
    const counts = await Promise.all(due.map(checkSafely))
    newMessages += counts.reduce((total, count) => total + count, 0)
    due = await claimDueMailboxes(pass)
  }
  return newMessages
}

export async function checkDueMailboxes() {
  const startedAt = new Date()
  await runPass({ startedAt, dueBefore: startedAt })
}

export async function checkMailboxNow(mailboxId: string) {
  const startedAt = new Date()
  const dueBefore = new Date(
    startedAt.getTime() + MAIL_CHECK_INTERVAL_MS - MANUAL_CHECK_GAP_MS
  )
  const newMessages = await runPass({ startedAt, dueBefore, mailboxId })
  return { outcome: await getMailCheckOutcome(mailboxId), newMessages }
}
