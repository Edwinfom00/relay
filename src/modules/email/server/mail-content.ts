import "server-only"
import { and, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import { mailMessage } from "@/db/mail-schema"
import { mailbox } from "@/db/mailbox-schema"
import { errorCode } from "@/lib/error-code"
import { openMailAccess } from "@/modules/accounts/server"
import {
  getMailboxSource,
  SourceRefusal,
  type MailboxSource,
} from "@/server/providers/mailbox-source"

async function findMail(mailboxIds: string[], messageId: string) {
  if (mailboxIds.length === 0) return undefined
  const [mail] = await db
    .select({
      mailboxId: mailMessage.mailboxId,
      provider: mailbox.provider,
      providerMessageId: mailMessage.providerMessageId,
      textBody: mailMessage.textBody,
      snippet: mailMessage.snippet,
      attachments: mailMessage.attachments,
    })
    .from(mailMessage)
    .innerJoin(mailbox, eq(mailbox.id, mailMessage.mailboxId))
    .where(
      and(
        eq(mailMessage.id, messageId),
        inArray(mailMessage.mailboxId, mailboxIds)
      )
    )
  return mail
}

type FoundMail = NonNullable<Awaited<ReturnType<typeof findMail>>>

async function readFromSource<TResult>(
  { mailboxId, provider }: FoundMail,
  read: (source: MailboxSource, accessToken: string) => Promise<TResult>
) {
  async function attempt(mustRenew: boolean) {
    const access = await openMailAccess({ mailboxId, provider, mustRenew })
    return access.status === "open"
      ? read(getMailboxSource(provider), access.accessToken)
      : undefined
  }

  try {
    return await attempt(false)
  } catch (error) {
    if (error instanceof SourceRefusal && error.reason === "unauthorized") {
      return attempt(true)
    }
    throw error
  }
}

async function readOriginal(mail: FoundMail) {
  try {
    return await readFromSource(mail, (source, accessToken) =>
      source.readContent(accessToken, mail.providerMessageId)
    )
  } catch (error) {
    console.warn("[email] Original mail was not read", errorCode(error))
    return undefined
  }
}

export async function readMailContent(
  mailboxIds: string[],
  messageId: string
) {
  const mail = await findMail(mailboxIds, messageId)
  if (!mail) return undefined

  const original = await readOriginal(mail)
  if (original) return { ...original, isOriginal: true }
  return {
    html: null,
    text: mail.textBody ?? mail.snippet,
    parts: (mail.attachments ?? [])
      .filter(({ isInline }) => !isInline)
      .map(({ partId, name, mimeType, size }) => ({
        partId,
        name,
        mimeType,
        size,
        contentId: null,
      })),
    isOriginal: false,
  }
}

export async function readMailFile(
  mailboxIds: string[],
  messageId: string,
  partId: string
) {
  const mail = await findMail(mailboxIds, messageId)
  return (
    mail &&
    readFromSource(mail, (source, accessToken) =>
      source.readFile(accessToken, mail.providerMessageId, partId)
    )
  )
}
