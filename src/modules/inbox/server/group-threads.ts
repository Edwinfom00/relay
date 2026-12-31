import "server-only"
import { subDays } from "date-fns"
import { getFormatter, getTranslations } from "next-intl/server"
import type {
  ThreadGroup,
  ThreadGroupId,
  ThreadItem,
} from "@/modules/inbox/@types"
import { RECENT_DAYS, THREAD_GROUPS } from "@/modules/inbox/constants"
import type { ThreadPage } from "@/modules/inbox/server/queries"

type GroupOptions = {
  isOutgoing: boolean
  pinsStarred: boolean
}

export async function groupThreads(
  { threads, timeZone }: Pick<ThreadPage, "threads" | "timeZone">,
  { isOutgoing, pinsStarred }: GroupOptions
): Promise<ThreadGroup[]> {
  const [format, t] = await Promise.all([
    getFormatter(),
    getTranslations("inbox"),
  ])
  const now = new Date()

  function dayOf(date: Date) {
    return format.dateTime(date, { dateStyle: "short", timeZone })
  }

  const today = dayOf(now)
  const yesterday = dayOf(subDays(now, 1))
  const recentStart = subDays(now, RECENT_DAYS)

  function groupOf(receivedAt: Date, isStarred: boolean): ThreadGroupId {
    if (pinsStarred && isStarred) return "starred"
    const day = dayOf(receivedAt)
    if (day === today) return "today"
    if (day === yesterday) return "yesterday"
    return receivedAt > recentStart ? "week" : "earlier"
  }

  const sorted = threads.map((thread) => {
    const { receivedAt, recipients, senderName, senderAddress } = thread
    const names = recipients.to.map(({ name, address }) => name || address)
    const sender = senderName || senderAddress || t("unknownSender")
    const outgoingTitle =
      names.length > 0
        ? t("to", { names: format.list(names) })
        : t("noRecipient")

    const item: ThreadItem = {
      id: thread.id,
      person: isOutgoing ? (names[0] ?? "") : sender,
      title: isOutgoing ? outgoingTitle : sender,
      subject: thread.subject || t("noSubject"),
      snippet: thread.snippet,
      messageCount: thread.messageCount,
      receivedAt: receivedAt.toISOString(),
      receivedLabel:
        dayOf(receivedAt) === today
          ? format.dateTime(receivedAt, { timeStyle: "short", timeZone })
          : format.dateTime(receivedAt, {
              day: "numeric",
              month: "short",
              timeZone,
            }),
      isUnread: thread.isUnread && !isOutgoing,
      isStarred: thread.isStarred,
      hasAttachments: thread.hasAttachments,
      categories: thread.categories,
    }
    return { group: groupOf(receivedAt, thread.isStarred), item }
  })

  return THREAD_GROUPS.map((id) => ({
    id,
    threads: sorted.filter(({ group }) => group === id).map(({ item }) => item),
  })).filter((group) => group.threads.length > 0)
}
