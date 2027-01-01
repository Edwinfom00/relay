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
import {
  isInboxView,
  isOutgoingView,
  sectionOf,
} from "@/modules/inbox/validators/thread-view"
import { logoOf } from "./sender-logos"
import { createUpcomingLabels } from "./upcoming-labels"

type Formatter = Awaited<ReturnType<typeof getFormatter>>

export function toReceivedLabel(
  format: Formatter,
  receivedAt: Date,
  timeZone?: string
) {
  const day = { dateStyle: "short", timeZone } as const
  return format.dateTime(receivedAt, day) === format.dateTime(new Date(), day)
    ? format.dateTime(receivedAt, { timeStyle: "short", timeZone })
    : format.dateTime(receivedAt, { day: "numeric", month: "short", timeZone })
}

export async function groupThreads({
  view,
  threads,
  timeZone,
}: Pick<ThreadPage, "view" | "threads" | "timeZone">): Promise<ThreadGroup[]> {
  const listsOutgoing = isOutgoingView(view)
  const pinsStarred = isInboxView(view)
  const listsNeeded = sectionOf(view) === "needs-reply"
  const listsSnoozed = sectionOf(view) === "snoozed"
  const [format, t] = await Promise.all([
    getFormatter(),
    getTranslations("inbox"),
  ])
  const now = new Date()
  const upcoming = createUpcomingLabels(format, timeZone)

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
    const { receivedAt, recipients, senderName, senderAddress, wakesAt } =
      thread
    const isWaiting = !!wakesAt && wakesAt > now
    const isWoken =
      pinsStarred && !!wakesAt && !isWaiting && wakesAt > receivedAt
    const listedAt = wakesAt && isWoken ? wakesAt : receivedAt
    const isOutgoing =
      listsOutgoing || (view.kind === "everywhere" && thread.isSent)
    const sender = senderName || senderAddress || t("unknownSender")
    const isReplyDraft =
      sectionOf(view) === "drafts" && !thread.isProviderDraft
    const recipient = isReplyDraft
      ? { name: senderName, address: senderAddress }
      : recipients.to[0]
    const names = isReplyDraft
      ? [sender]
      : recipients.to.map(({ name, address }) => name || address)
    const outgoingTitle =
      names.length > 0
        ? t("to", { names: format.list(names) })
        : t("noRecipient")

    const item: ThreadItem = {
      id: thread.id,
      mailboxId: thread.mailboxId,
      person: isOutgoing ? (names[0] ?? "") : sender,
      logo: isOutgoing
        ? logoOf(recipient?.address, recipient?.name)
        : logoOf(senderAddress, senderName),
      title: isOutgoing ? outgoingTitle : sender,
      subject: thread.subject || t("noSubject"),
      snippet: (listsNeeded && thread.reply?.excerpt) || thread.snippet,
      messageCount: thread.messageCount,
      receivedAt: (listsSnoozed && wakesAt
        ? wakesAt
        : listedAt
      ).toISOString(),
      receivedLabel:
        listsSnoozed && wakesAt
          ? upcoming.labelOf(wakesAt)
          : toReceivedLabel(format, listedAt, timeZone),
      isUnread: thread.isUnread && !isOutgoing,
      isStarred: thread.isStarred,
      hasAttachments: thread.hasAttachments,
      isInInbox: thread.isInInbox,
      snooze:
        wakesAt && (isWaiting || isWoken)
          ? { label: upcoming.titleOf(wakesAt), isWaiting }
          : undefined,
      reply: thread.reply && {
        kind: thread.reply.intent ?? "marked",
        excerpt: thread.reply.excerpt ?? undefined,
      },
      categories: thread.categories,
      bundled: thread.bundled.map((mail) => ({
        id: mail.id,
        subject: mail.subject || t("noSubject"),
        snippet: mail.snippet,
        receivedAt: mail.receivedAt.toISOString(),
        receivedLabel: toReceivedLabel(format, mail.receivedAt, timeZone),
        isUnread: mail.isUnread,
      })),
    }
    return {
      group:
        listsSnoozed && wakesAt
          ? upcoming.groupOf(wakesAt)
          : groupOf(listedAt, thread.isStarred),
      item,
    }
  })

  return THREAD_GROUPS.map((id) => ({
    id,
    threads: sorted.filter(({ group }) => group === id).map(({ item }) => item),
  })).filter((group) => group.threads.length > 0)
}
