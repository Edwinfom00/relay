import "server-only"
import { and, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import { mailMessage } from "@/db/mail-schema"
import {
  announceMail,
  findPermittedMailbox,
  openMailActions,
} from "@/modules/accounts/server"
import {
  getMailboxSource,
  isSyncedProvider,
  SourceRefusal,
} from "@/server/providers/mailbox-source"

type MailReader = {
  userId: string
  mailboxIds: string[]
}

type UnreadMail = {
  id: string
  providerMessageId: string
}

export type ReadMarking = "marked" | "unchanged" | "unapproved"

async function markInMailbox(
  userId: string,
  mailboxId: string,
  mails: UnreadMail[]
): Promise<ReadMarking> {
  const mailbox = await findPermittedMailbox(userId, mailboxId, "organize")
  if (!mailbox || !isSyncedProvider(mailbox.provider)) return "unchanged"
  const { provider } = mailbox
  const providerIds = mails.map(({ providerMessageId }) => providerMessageId)

  async function attempt(mustRenew: boolean): Promise<ReadMarking> {
    const opened = await openMailActions({ mailboxId, provider, mustRenew })
    if (opened.status === "unapproved") return "unapproved"
    if (opened.status === "lost" || opened.access.kind !== "token") {
      return "unchanged"
    }
    await getMailboxSource(provider).markRead(
      opened.access.accessToken,
      providerIds
    )
    return "marked"
  }

  const marking = await attempt(false).catch((error: unknown) => {
    if (error instanceof SourceRefusal && error.reason === "unauthorized") {
      return attempt(true)
    }
    throw error
  })
  if (marking !== "marked") return marking

  await db.transaction(async (tx) => {
    await tx
      .update(mailMessage)
      .set({ isUnread: false })
      .where(
        inArray(
          mailMessage.id,
          mails.map(({ id }) => id)
        )
      )
    await announceMail(tx, mailboxId)
  })
  return marking
}

export async function markMailRead(
  { userId, mailboxIds }: MailReader,
  messageIds: string[]
): Promise<ReadMarking> {
  if (mailboxIds.length === 0 || messageIds.length === 0) return "unchanged"
  const unread = await db
    .select({
      id: mailMessage.id,
      mailboxId: mailMessage.mailboxId,
      providerMessageId: mailMessage.providerMessageId,
    })
    .from(mailMessage)
    .where(
      and(
        inArray(mailMessage.id, messageIds),
        inArray(mailMessage.mailboxId, mailboxIds),
        eq(mailMessage.isUnread, true)
      )
    )

  const markings = await Promise.all(
    [...Map.groupBy(unread, ({ mailboxId }) => mailboxId)].map(
      ([mailboxId, mails]) => markInMailbox(userId, mailboxId, mails)
    )
  )
  if (markings.includes("unapproved")) return "unapproved"
  return markings.includes("marked") ? "marked" : "unchanged"
}
