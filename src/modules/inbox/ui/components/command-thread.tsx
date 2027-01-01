import { PaperclipIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import type { ThreadItem } from "@/modules/inbox/@types"
import { MatchedText } from "./matched-text"
import { SenderAvatar } from "./sender-avatar"

type CommandThreadProps = {
  thread: ThreadItem
  query: string
}

export function CommandThread({ thread, query }: CommandThreadProps) {
  const t = useTranslations("inbox")
  const { person, logo, title, subject, snippet, isUnread } = thread

  return (
    <span className="flex min-w-0 flex-1 items-start gap-3 py-2">
      <span className="flex pt-0.5">
        <SenderAvatar person={person} logo={logo} size="sm" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline gap-2">
          <span
            className={cn("app-item min-w-0 truncate", isUnread && "font-semibold")}
          >
            <MatchedText text={title} query={query} />
          </span>
          {isUnread && (
            <span className="size-1.5 shrink-0 self-center rounded-full bg-secondary">
              <span className="sr-only">{t("unread")}</span>
            </span>
          )}
          <span className="app-meta ml-auto flex shrink-0 items-center gap-1.5 text-muted-foreground tabular-nums">
            {thread.hasAttachments && (
              <PaperclipIcon aria-hidden="true" className="size-3!" />
            )}
            <time dateTime={thread.receivedAt}>{thread.receivedLabel}</time>
          </span>
        </span>
        <span className="app-meta truncate text-muted-foreground">
          <span className="text-foreground">
            <MatchedText text={subject} query={query} />
          </span>
          {snippet && (
            <>
              {" "}
              <MatchedText text={snippet} query={query} />
            </>
          )}
        </span>
      </span>
    </span>
  )
}
