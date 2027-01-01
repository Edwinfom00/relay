import "server-only"
import { and, asc, eq, inArray, lte } from "drizzle-orm"
import { db } from "@/db"
import { mailMessage } from "@/db/mail-schema"
import {
  findPermittedMailbox,
  markAccessLost,
  openMailActions,
} from "@/modules/accounts/server"
import type { SendRefusalReason } from "@/modules/email/@types"
import {
  deliverMail,
  DeliveryRefusal,
  type OutgoingMail,
} from "@/server/providers/mailbox-delivery"

type MailSender = {
  userId: string
  name: string
}

export type MailToSend = Omit<OutgoingMail, "from" | "answered"> & {
  mailboxId: string
  answeredId?: string
}

type SendResult =
  | { status: "sent" }
  | { status: "refused"; reason: SendRefusalReason }

const REFERENCES_MAX = 20

async function findAnswered(mailboxId: string, messageId: string) {
  const [answered] = await db
    .select({
      threadId: mailMessage.providerThreadId,
      receivedAt: mailMessage.receivedAt,
      internetMessageId: mailMessage.internetMessageId,
    })
    .from(mailMessage)
    .where(
      and(eq(mailMessage.id, messageId), eq(mailMessage.mailboxId, mailboxId))
    )
  if (!answered?.internetMessageId) return undefined

  const { threadId, receivedAt, internetMessageId } = answered
  const earlier = await db
    .select({ id: mailMessage.internetMessageId })
    .from(mailMessage)
    .where(
      and(
        eq(mailMessage.mailboxId, mailboxId),
        eq(mailMessage.providerThreadId, threadId),
        lte(mailMessage.receivedAt, receivedAt)
      )
    )
    .orderBy(asc(mailMessage.receivedAt))
  const references = earlier
    .flatMap(({ id }) => (id && id !== internetMessageId ? [id] : []))
    .slice(1 - REFERENCES_MAX)
  return { threadId, references: [...references, internetMessageId] }
}

export async function sendMailboxMail(
  { userId, name }: MailSender,
  { mailboxId, answeredId, ...mail }: MailToSend
): Promise<SendResult> {
  const mailbox = await findPermittedMailbox(userId, mailboxId, "send")
  if (!mailbox) return { status: "refused", reason: "notAllowed" }

  const { provider, address } = mailbox
  const outgoing = {
    ...mail,
    from: { name, address },
    answered: answeredId
      ? await findAnswered(mailboxId, answeredId)
      : undefined,
  }

  async function attempt(mustRenew: boolean): Promise<SendResult> {
    const opened = await openMailActions({ mailboxId, provider, mustRenew })
    if (opened.status === "unapproved") {
      return { status: "refused", reason: "unapproved" }
    }
    if (opened.status === "lost") {
      await markAccessLost(mailboxId)
      return { status: "refused", reason: "accessLost" }
    }

    try {
      await deliverMail(provider, opened.access, outgoing)
      return { status: "sent" }
    } catch (error) {
      if (!(error instanceof DeliveryRefusal)) throw error
      if (error.reason !== "unauthorized") {
        return { status: "refused", reason: error.reason }
      }
      if (!mustRenew && opened.access.kind === "token") return attempt(true)
      return { status: "refused", reason: "accessLost" }
    }
  }

  return attempt(false)
}

export async function checkSending(userId: string, mailboxId: string) {
  const mailbox = await findPermittedMailbox(userId, mailboxId, "send")
  if (!mailbox) return { status: "refused", reason: "notAllowed" } as const

  const { provider, workspaceId } = mailbox
  const opened = await openMailActions({ mailboxId, provider })
  if (opened.status === "unapproved") {
    return { status: "refused", reason: "unapproved" } as const
  }
  if (opened.status === "lost") {
    await markAccessLost(mailboxId)
    return { status: "refused", reason: "accessLost" } as const
  }
  return { status: "allowed", workspaceId } as const
}

export async function findMailboxOfMail(
  mailboxIds: string[],
  messageId: string
) {
  if (mailboxIds.length === 0) return undefined
  const [mail] = await db
    .select({ mailboxId: mailMessage.mailboxId })
    .from(mailMessage)
    .where(
      and(
        eq(mailMessage.id, messageId),
        inArray(mailMessage.mailboxId, mailboxIds)
      )
    )
  return mail?.mailboxId
}
