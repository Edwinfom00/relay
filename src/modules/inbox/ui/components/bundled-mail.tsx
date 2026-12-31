import { useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ThreadItem } from "@/modules/inbox/@types"
import { SenderAvatar } from "./sender-avatar"

type BundledMailProps = {
  thread: ThreadItem
}

export function BundledMail({ thread }: BundledMailProps) {
  const t = useTranslations("inbox")
  const { bundled, person, logo, title, messageCount } = thread

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-6">
      <div className="flex items-center gap-3">
        <SenderAvatar person={person} logo={logo} />
        <div className="min-w-0 flex-1">
          <h2 className="app-title truncate">{title}</h2>
          <p className="app-body text-muted-foreground">
            {t("messages", { count: messageCount })}
          </p>
        </div>
        <Badge variant="outline" className="app-meta rounded-md">
          {t("reading.soon")}
        </Badge>
      </div>
      <ul className="flex flex-col divide-y rounded-md border">
        {bundled.map((mail) => (
          <li key={mail.id} className="flex flex-col gap-0.5 px-4 py-3">
            <span className="flex items-baseline gap-3">
              <span
                className={cn(
                  "app-body min-w-0 flex-1 wrap-anywhere",
                  mail.isUnread ? "font-semibold" : "font-medium"
                )}
              >
                {mail.subject}
                {mail.isUnread && (
                  <span className="sr-only"> {t("unread")}</span>
                )}
              </span>
              <time
                dateTime={mail.receivedAt}
                className="app-meta shrink-0 text-muted-foreground tabular-nums"
              >
                {mail.receivedLabel}
              </time>
            </span>
            {mail.snippet && (
              <span className="app-body line-clamp-2 wrap-anywhere text-muted-foreground">
                {mail.snippet}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="app-body text-center text-balance text-muted-foreground">
        {t("reading.bundleDescription", { count: bundled.length })}
      </p>
    </div>
  )
}
