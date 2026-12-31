import { InboxIcon } from "lucide-react"
import { getFormatter, getTranslations } from "next-intl/server"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { getInbox } from "@/modules/inbox/server/queries"
import { InboxFrame } from "@/modules/inbox/ui/components/inbox-frame"
import { ThreadRow } from "@/modules/inbox/ui/components/thread-row"

export async function InboxView() {
  const { mailboxes, threads, timeZone } = await getInbox()
  const [t, format] = await Promise.all([
    getTranslations("inbox"),
    getFormatter(),
  ])
  const today = format.dateTime(new Date(), { dateStyle: "short", timeZone })

  return (
    <InboxFrame>
      <div className="flex flex-col gap-0.5 px-4 pt-6 pb-4 sm:px-6">
        <h1 className="app-title">{t("title")}</h1>
        <p className="app-meta truncate text-muted-foreground">
          {format.list(mailboxes.map(({ address }) => address))}
        </p>
      </div>
      {threads.length > 0 ? (
        <ul className="border-t">
          {threads.map((thread) => (
            <ThreadRow
              key={thread.id}
              thread={thread}
              today={today}
              timeZone={timeZone}
            />
          ))}
        </ul>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon" className="rounded-md">
              <InboxIcon />
            </EmptyMedia>
            <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </InboxFrame>
  )
}
