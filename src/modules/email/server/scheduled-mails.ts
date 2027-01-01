import "server-only"
import { generateId } from "better-auth"
import {
  and,
  asc,
  count,
  eq,
  inArray,
  isNotNull,
  max,
  ne,
  sql,
} from "drizzle-orm"
import { db } from "@/db"
import { mailDraft } from "@/db/mail-draft-schema"
import { replyDraft } from "@/db/reply-draft-schema"
import { scheduledMail, scheduledMailFile } from "@/db/scheduled-mail-schema"
import type { LocalMoment } from "@/lib/local-moment"
import type { MailboxActor } from "@/modules/accounts/server"
import {
  DELIVERY_ATTEMPTS_MAX,
  SCHEDULED_MAILS_MAX,
} from "@/modules/email/constants/scheduling"
import { snippetOf } from "./mail-drafts"
import { checkSending, type MailToSend } from "./send-mail"

type ScheduleOwner = {
  userId: string
  mailboxIds: string[]
}

type ScheduleMoment = LocalMoment & { sendsAt: Date }

type MailToSchedule = Pick<
  typeof scheduledMail.$inferInsert,
  | "id"
  | "mailboxId"
  | "answeredId"
  | "mode"
  | "to"
  | "cc"
  | "bcc"
  | "subject"
  | "html"
  | "quotesOriginal"
  | "outgoingHtml"
> & {
  attachments: MailToSend["attachments"]
}

const isChangeable = ne(scheduledMail.status, "sending")

function isOwned({ userId, mailboxIds }: ScheduleOwner) {
  return and(
    eq(scheduledMail.userId, userId),
    inArray(scheduledMail.mailboxId, mailboxIds)
  )
}

function toSchedule({ sendsAt, localTime, timeZone }: ScheduleMoment) {
  return {
    sendsAt,
    localTime,
    timeZone,
    nextAttemptAt: sendsAt,
    status: "waiting" as const,
    failure: null,
    attempts: 0,
    startedAt: null,
  }
}

export async function scheduleMail(
  userId: string,
  { attachments, ...mail }: MailToSchedule,
  moment: ScheduleMoment
) {
  const [sending, [existing]] = await Promise.all([
    checkSending(userId, mail.mailboxId),
    db
      .select({ total: count() })
      .from(scheduledMail)
      .where(eq(scheduledMail.userId, userId)),
  ])
  if (sending.status === "refused") return sending
  if (existing.total >= SCHEDULED_MAILS_MAX) {
    return { status: "too-many" } as const
  }

  await db.transaction(async (tx) => {
    await tx.insert(scheduledMail).values({
      ...mail,
      ...toSchedule(moment),
      workspaceId: sending.workspaceId,
      userId,
      snippet: snippetOf(mail.html),
    })
    for (const [position, file] of attachments.entries()) {
      await tx.insert(scheduledMailFile).values({
        id: generateId(),
        scheduledMailId: mail.id,
        position,
        name: file.name,
        mimeType: file.mimeType,
        contentId: file.contentId,
        size: file.data.length,
        data: file.data,
      })
    }
    await (mail.answeredId
      ? tx
          .delete(replyDraft)
          .where(
            and(
              eq(replyDraft.userId, userId),
              eq(replyDraft.messageId, mail.answeredId)
            )
          )
      : tx
          .delete(mailDraft)
          .where(and(eq(mailDraft.id, mail.id), eq(mailDraft.userId, userId))))
  })
  return { status: "scheduled" } as const
}

export async function listScheduledMails(owner: ScheduleOwner) {
  if (owner.mailboxIds.length === 0) return []
  const files = db
    .select({
      scheduledMailId: scheduledMailFile.scheduledMailId,
      listed: sql<
        { name: string; size: number }[]
      >`json_agg(json_build_object('name', ${scheduledMailFile.name}, 'size', ${scheduledMailFile.size}) order by ${scheduledMailFile.position})`.as(
        "listed"
      ),
    })
    .from(scheduledMailFile)
    .innerJoin(
      scheduledMail,
      eq(scheduledMail.id, scheduledMailFile.scheduledMailId)
    )
    .where(and(isOwned(owner), sql`${scheduledMailFile.contentId} is null`))
    .groupBy(scheduledMailFile.scheduledMailId)
    .as("files")

  const rows = await db
    .select({
      id: scheduledMail.id,
      mailboxId: scheduledMail.mailboxId,
      answeredId: scheduledMail.answeredId,
      to: scheduledMail.to,
      cc: scheduledMail.cc,
      bcc: scheduledMail.bcc,
      subject: scheduledMail.subject,
      snippet: scheduledMail.snippet,
      sendsAt: scheduledMail.sendsAt,
      timeZone: scheduledMail.timeZone,
      status: scheduledMail.status,
      failure: scheduledMail.failure,
      attempts: scheduledMail.attempts,
      createdAt: scheduledMail.createdAt,
      files: files.listed,
    })
    .from(scheduledMail)
    .leftJoin(files, eq(files.scheduledMailId, scheduledMail.id))
    .where(isOwned(owner))
    .orderBy(asc(scheduledMail.sendsAt), asc(scheduledMail.id))
  return rows.map(({ files: listed, ...mail }) => ({
    ...mail,
    files: listed ?? [],
  }))
}

export type ListedScheduledMail = Awaited<
  ReturnType<typeof listScheduledMails>
>[number]

export async function readScheduledLetter(owner: ScheduleOwner, id: string) {
  if (owner.mailboxIds.length === 0) return undefined
  const [letter] = await db
    .select({ html: scheduledMail.outgoingHtml })
    .from(scheduledMail)
    .where(and(eq(scheduledMail.id, id), isOwned(owner)))
  if (!letter) return undefined

  const images = await db
    .select({
      contentId: scheduledMailFile.contentId,
      mimeType: scheduledMailFile.mimeType,
      data: scheduledMailFile.data,
    })
    .from(scheduledMailFile)
    .where(
      and(
        eq(scheduledMailFile.scheduledMailId, id),
        isNotNull(scheduledMailFile.contentId)
      )
    )
  return { ...letter, images }
}

export async function countScheduledMails(
  userId: string,
  mailboxIds: string[]
) {
  if (mailboxIds.length === 0) return []
  return db
    .select({
      mailboxId: scheduledMail.mailboxId,
      total: count(),
      failed:
        sql<number>`count(*) filter (where ${eq(scheduledMail.status, "failed")})`.mapWith(
          Number
        ),
    })
    .from(scheduledMail)
    .where(isOwned({ userId, mailboxIds }))
    .groupBy(scheduledMail.mailboxId)
}

export async function rescheduleMail(
  owner: ScheduleOwner,
  id: string,
  moment: ScheduleMoment
) {
  if (owner.mailboxIds.length === 0) return false
  const moved = await db
    .update(scheduledMail)
    .set(toSchedule(moment))
    .where(and(eq(scheduledMail.id, id), isOwned(owner), isChangeable))
    .returning({ id: scheduledMail.id })
  return moved.length > 0
}

export async function discardScheduledMail(owner: ScheduleOwner, id: string) {
  if (owner.mailboxIds.length === 0) return false
  const discarded = await db
    .delete(scheduledMail)
    .where(and(eq(scheduledMail.id, id), isOwned(owner), isChangeable))
    .returning({ id: scheduledMail.id })
  return discarded.length > 0
}

export async function returnToDrafts(owner: ScheduleOwner, id: string) {
  if (owner.mailboxIds.length === 0) return { status: "missing" } as const
  return db.transaction(async (tx) => {
    const [mail] = await tx
      .select()
      .from(scheduledMail)
      .where(and(eq(scheduledMail.id, id), isOwned(owner), isChangeable))
      .for("update")
    if (!mail) return { status: "missing" } as const

    const { workspaceId, userId, mailboxId, answeredId, mode, snippet } = mail
    const letter = {
      to: mail.to,
      cc: mail.cc,
      bcc: mail.bcc,
      subject: mail.subject,
      html: mail.html,
    }
    if (answeredId && mode) {
      const restored = await tx
        .insert(replyDraft)
        .values({
          id: generateId(),
          workspaceId,
          userId,
          messageId: answeredId,
          mode,
          quotesOriginal: mail.quotesOriginal,
          ...letter,
        })
        .onConflictDoNothing()
        .returning({ id: replyDraft.id })
      if (restored.length === 0) return { status: "draft-exists" } as const
    } else {
      await tx
        .insert(mailDraft)
        .values({ id, workspaceId, userId, mailboxId, snippet, ...letter })
    }

    await tx.delete(scheduledMail).where(eq(scheduledMail.id, id))
    return answeredId && mode
      ? ({ status: "restored", kind: "reply", answeredId } as const)
      : ({
          status: "restored",
          kind: "mail",
          draft: { mailboxId, ...letter },
        } as const)
  })
}

export async function getLastScheduleChange({
  userId,
  workspaceId,
}: MailboxActor) {
  const [latest] = await db
    .select({ changedAt: max(scheduledMail.updatedAt) })
    .from(scheduledMail)
    .where(
      and(
        eq(scheduledMail.userId, userId),
        eq(scheduledMail.workspaceId, workspaceId)
      )
    )
  return latest?.changedAt?.getTime() ?? 0
}

export function isRetrying({
  status,
  attempts,
}: Pick<ListedScheduledMail, "status" | "attempts">) {
  return (
    status === "waiting" && attempts > 0 && attempts < DELIVERY_ATTEMPTS_MAX
  )
}
