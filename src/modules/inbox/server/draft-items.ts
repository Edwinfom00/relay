import "server-only"
import { getFormatter, getTranslations } from "next-intl/server"
import type { listMailDrafts } from "@/modules/email/server"
import type { ThreadItem } from "@/modules/inbox/@types"
import { toReceivedLabel } from "./group-threads"
import { logoOf } from "./sender-logos"

type ListedDraft = Awaited<ReturnType<typeof listMailDrafts>>[number]

export async function toDraftItems(
  drafts: ListedDraft[],
  timeZone?: string
): Promise<ThreadItem[]> {
  const [format, t] = await Promise.all([
    getFormatter(),
    getTranslations("inbox"),
  ])

  return drafts.map(({ id, mailboxId, to, subject, snippet, updatedAt }) => ({
    id,
    mailboxId,
    person: to[0] ?? "",
    logo: logoOf(to[0]),
    title:
      to.length > 0 ? t("to", { names: format.list(to) }) : t("noRecipient"),
    subject: subject || t("noSubject"),
    snippet,
    messageCount: 1,
    receivedAt: updatedAt.toISOString(),
    receivedLabel: toReceivedLabel(format, updatedAt, timeZone),
    isUnread: false,
    isStarred: false,
    hasAttachments: false,
    isInInbox: false,
    categories: [],
    bundled: [],
  }))
}
