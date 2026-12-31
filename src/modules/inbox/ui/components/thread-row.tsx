import { useFormatter, useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import type { InboxThread } from "@/modules/inbox/server/queries"

type ThreadRowProps = {
  thread: InboxThread
  isOutgoing: boolean
  today: string
  timeZone?: string
}

export function ThreadRow({
  thread,
  isOutgoing,
  today,
  timeZone,
}: ThreadRowProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const { isUnread, receivedAt, subject, snippet } = thread
  const recipients = thread.recipients.to.map(
    ({ name, address }) => name || address
  )
  const outgoingLabel =
    recipients.length > 0
      ? t("to", { names: format.list(recipients) })
      : t("noRecipient")
  const day = format.dateTime(receivedAt, { dateStyle: "short", timeZone })

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 border-b px-4 py-2.5 last:border-b-0 sm:grid-cols-[auto_12rem_minmax(0,1fr)_auto] sm:px-6">
      <span
        className={cn(
          "size-1.5 self-center rounded-full",
          isUnread && "bg-secondary"
        )}
      >
        {isUnread && <span className="sr-only">{t("unread")}</span>}
      </span>
      <span
        className={cn(
          "app-item truncate",
          isUnread ? "font-semibold" : "text-muted-foreground"
        )}
      >
        {isOutgoing
          ? outgoingLabel
          : thread.senderName || thread.senderAddress}
      </span>
      <p className="app-body truncate max-sm:order-last max-sm:col-start-2 max-sm:col-end-4">
        <span className={cn(isUnread && "font-semibold")}>
          {subject || t("noSubject")}
        </span>
        {snippet && (
          <span className="text-muted-foreground"> {snippet}</span>
        )}
      </p>
      <time
        dateTime={receivedAt.toISOString()}
        className="app-meta text-right whitespace-nowrap text-muted-foreground tabular-nums"
      >
        {day === today
          ? format.dateTime(receivedAt, { timeStyle: "short", timeZone })
          : format.dateTime(receivedAt, {
              day: "numeric",
              month: "short",
              timeZone,
            })}
      </time>
    </li>
  )
}
