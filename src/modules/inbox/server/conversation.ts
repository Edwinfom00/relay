import "server-only"
import { getFormatter, getTranslations } from "next-intl/server"
import type { StoredMail } from "@/modules/email/server"
import type {
  Conversation,
  MailContact,
  WorkspaceStamp,
} from "@/modules/inbox/@types"
import { logoOf } from "./sender-logos"

export async function toConversation(
  newestFirst: StoredMail[],
  workspace: WorkspaceStamp,
  timeZone?: string
): Promise<Conversation> {
  const [format, t] = await Promise.all([
    getFormatter(),
    getTranslations("inbox"),
  ])
  const [newest] = newestFirst
  const oldest = newestFirst[newestFirst.length - 1]
  const year = new Date().getFullYear()

  function toContact(
    { name, address }: { name: string; address: string },
    ownAddress: string
  ): MailContact {
    return {
      name: name || address || t("unknownSender"),
      address,
      isOwn: address.toLowerCase() === ownAddress.toLowerCase(),
      logo: logoOf(address, name),
    }
  }

  const mails = newestFirst.map((mail) => {
    const { receivedAt, recipients } = mail
    return {
      id: mail.id,
      subject: mail.subject || t("noSubject"),
      snippet: mail.snippet,
      sender: toContact(
        { name: mail.senderName, address: mail.senderAddress },
        mail.address
      ),
      to: recipients.to.map((contact) => toContact(contact, mail.address)),
      cc: recipients.cc.map((contact) => toContact(contact, mail.address)),
      receivedAt: receivedAt.toISOString(),
      receivedLabel: format.dateTime(receivedAt, {
        day: "numeric",
        month: "long",
        year: receivedAt.getFullYear() === year ? undefined : "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone,
      }),
      receivedTitle: format.dateTime(receivedAt, {
        dateStyle: "full",
        timeStyle: "long",
        timeZone,
      }),
      isUnread: mail.isUnread,
      isStarred: mail.isStarred,
      isDraft: mail.isDraft,
      draft: mail.draft,
      files: (mail.attachments ?? [])
        .filter(({ isInline }) => !isInline)
        .map(({ partId, name, mimeType, size }) => ({
          mailId: mail.id,
          partId,
          name,
          mimeType,
          size,
        })),
    }
  })

  const people = new Map<string, MailContact>()
  for (const { sender, to, cc } of mails.toReversed()) {
    for (const contact of [sender, ...to, ...cc]) {
      if (!people.has(contact.address)) people.set(contact.address, contact)
    }
  }

  const dayFormat = {
    day: "numeric",
    month: "long",
    year: oldest.receivedAt.getFullYear() === year ? undefined : "numeric",
    timeZone,
  } as const

  return {
    workspace,
    periodLabel: format.dateTimeRange(
      oldest.receivedAt,
      newest.receivedAt,
      dayFormat
    ),
    spansDays:
      format.dateTime(oldest.receivedAt, dayFormat) !==
      format.dateTime(newest.receivedAt, dayFormat),
    postmark: {
      day: format.dateTime(newest.receivedAt, { day: "numeric", timeZone }),
      month: format.dateTime(newest.receivedAt, { month: "short", timeZone }),
      year: format.dateTime(newest.receivedAt, { year: "numeric", timeZone }),
    },
    address: newest.address,
    webUrl: newest.webUrl,
    people: [...people.values()],
    mails,
  }
}
