import "server-only"
import { and, asc, eq, inArray, lt, lte, ne, sql, type SQL } from "drizzle-orm"
import { db } from "@/db"
import { user } from "@/db/auth-schema"
import { scheduledMail, scheduledMailFile } from "@/db/scheduled-mail-schema"
import { errorCode } from "@/lib/error-code"
import {
  DELIVERY_ATTEMPTS_MAX,
  DELIVERY_LEASE_MS,
  DELIVERY_RETRY_MS,
  DUE_MAILS_BATCH_SIZE,
  PASSING_FAILURES,
  type ScheduleFailure,
} from "@/modules/email/constants/scheduling"
import { checkMailboxNow } from "./mail-checks"
import { sendMailboxMail } from "./send-mail"

type ClaimedMail = Awaited<ReturnType<typeof claimMails>>[number]

async function claimMails(isChosen: SQL | undefined) {
  const startedAt = new Date()
  const chosen = db
    .select({ id: scheduledMail.id })
    .from(scheduledMail)
    .where(isChosen)
    .orderBy(asc(scheduledMail.nextAttemptAt))
    .limit(DUE_MAILS_BATCH_SIZE)
    .for("update", { skipLocked: true })

  return db
    .update(scheduledMail)
    .set({
      status: "sending",
      startedAt,
      attempts: sql`${scheduledMail.attempts} + 1`,
    })
    .where(inArray(scheduledMail.id, chosen))
    .returning({
      id: scheduledMail.id,
      userId: scheduledMail.userId,
      mailboxId: scheduledMail.mailboxId,
      answeredId: scheduledMail.answeredId,
      mode: scheduledMail.mode,
      to: scheduledMail.to,
      cc: scheduledMail.cc,
      bcc: scheduledMail.bcc,
      subject: scheduledMail.subject,
      outgoingHtml: scheduledMail.outgoingHtml,
      attempts: scheduledMail.attempts,
      startedAt: scheduledMail.startedAt,
    })
}

function isClaimed({ id, startedAt }: ClaimedMail) {
  return and(
    eq(scheduledMail.id, id),
    eq(scheduledMail.status, "sending"),
    startedAt ? eq(scheduledMail.startedAt, startedAt) : undefined
  )
}

async function deliver(
  mail: ClaimedMail
): Promise<ScheduleFailure | undefined> {
  const { id, userId, mailboxId, answeredId, mode } = mail
  const [[sender], attachments] = await Promise.all([
    db.select({ name: user.name }).from(user).where(eq(user.id, userId)),
    db
      .select({
        name: scheduledMailFile.name,
        mimeType: scheduledMailFile.mimeType,
        contentId: scheduledMailFile.contentId,
        data: scheduledMailFile.data,
      })
      .from(scheduledMailFile)
      .where(eq(scheduledMailFile.scheduledMailId, id))
      .orderBy(asc(scheduledMailFile.position)),
  ])
  const result = await sendMailboxMail(
    { userId, name: sender?.name ?? "" },
    {
      mailboxId,
      answeredId: mode === "forward" ? undefined : (answeredId ?? undefined),
      to: mail.to,
      cc: mail.cc,
      bcc: mail.bcc,
      subject: mail.subject,
      html: mail.outgoingHtml,
      attachments: attachments.map(({ contentId, ...file }) => ({
        ...file,
        contentId: contentId ?? undefined,
      })),
    }
  )
  return result.status === "refused" ? result.reason : undefined
}

async function deliverSafely(mail: ClaimedMail) {
  try {
    return await deliver(mail)
  } catch (error) {
    console.error("[email] Scheduled mail was not sent", errorCode(error))
    return "unavailable" as const
  }
}

async function copySentMail(mailboxId: string) {
  try {
    await checkMailboxNow(mailboxId)
  } catch (error) {
    console.warn("[email] Sent mail was not copied yet", errorCode(error))
  }
}

async function sendClaimed(mail: ClaimedMail, canRetry: boolean) {
  const failure = await deliverSafely(mail)
  if (!failure) {
    await db.delete(scheduledMail).where(isClaimed(mail))
    void copySentMail(mail.mailboxId)
    return undefined
  }

  const mayPass =
    canRetry &&
    PASSING_FAILURES.includes(failure) &&
    mail.attempts < DELIVERY_ATTEMPTS_MAX
  await db
    .update(scheduledMail)
    .set(
      mayPass
        ? {
            status: "waiting",
            nextAttemptAt: new Date(Date.now() + DELIVERY_RETRY_MS),
          }
        : { status: "failed", failure }
    )
    .where(isClaimed(mail))
  return failure
}

async function failInterruptedMails() {
  await db
    .update(scheduledMail)
    .set({ status: "failed", failure: "uncertain" })
    .where(
      and(
        eq(scheduledMail.status, "sending"),
        lt(scheduledMail.startedAt, new Date(Date.now() - DELIVERY_LEASE_MS))
      )
    )
}

export async function sendDueMails() {
  await failInterruptedMails()
  const isDue = and(
    eq(scheduledMail.status, "waiting"),
    lte(scheduledMail.nextAttemptAt, new Date())
  )
  let claimed = await claimMails(isDue)
  while (claimed.length > 0) {
    await Promise.all(claimed.map((mail) => sendClaimed(mail, true)))
    claimed = await claimMails(isDue)
  }
}

export async function sendScheduledMailNow(
  userId: string,
  mailboxIds: string[],
  id: string
) {
  if (mailboxIds.length === 0) return { status: "missing" } as const
  const [mail] = await claimMails(
    and(
      eq(scheduledMail.id, id),
      eq(scheduledMail.userId, userId),
      inArray(scheduledMail.mailboxId, mailboxIds),
      ne(scheduledMail.status, "sending")
    )
  )
  if (!mail) return { status: "missing" } as const
  const reason = await sendClaimed(mail, false)
  return reason
    ? ({ status: "refused", reason } as const)
    : ({ status: "sent" } as const)
}
