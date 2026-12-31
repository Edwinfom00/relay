import { getFormatter } from "next-intl/server"
import type { ThreadPage as ThreadPageData } from "@/modules/inbox/server/queries"
import { InboxEmpty } from "./inbox-empty"
import { InboxFrame } from "./inbox-frame"
import { ThreadRow } from "./thread-row"

type ThreadPageProps = {
  page: ThreadPageData
  title: string
  emptyTitle: string
  emptyDescription: string
  isOutgoing?: boolean
}

export async function ThreadPage({
  page: { addresses, threads, timeZone },
  title,
  emptyTitle,
  emptyDescription,
  isOutgoing = false,
}: ThreadPageProps) {
  const format = await getFormatter()
  const today = format.dateTime(new Date(), { dateStyle: "short", timeZone })

  return (
    <InboxFrame>
      <div className="flex flex-col gap-0.5 px-4 pt-6 pb-4 sm:px-6">
        <h1 className="app-title truncate">{title}</h1>
        <p className="app-meta truncate text-muted-foreground">
          {format.list(addresses)}
        </p>
      </div>
      {threads.length > 0 ? (
        <ul className="border-t">
          {threads.map((thread) => (
            <ThreadRow
              key={thread.id}
              thread={thread}
              isOutgoing={isOutgoing}
              today={today}
              timeZone={timeZone}
            />
          ))}
        </ul>
      ) : (
        <InboxEmpty
          title={emptyTitle}
          description={emptyDescription}
          hasMailbox={addresses.length > 0}
        />
      )}
    </InboxFrame>
  )
}
