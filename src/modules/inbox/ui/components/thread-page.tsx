import { groupThreads } from "@/modules/inbox/server/group-threads"
import { toDraftItems } from "@/modules/inbox/server/draft-items"
import type { ThreadPage as ThreadPageData } from "@/modules/inbox/server/queries"
import { isInboxView } from "@/modules/inbox/validators/thread-view"
import { MailDesk } from "./mail-desk"

type ThreadPageProps = {
  page: ThreadPageData
  title: string
  emptyTitle: string
  emptyDescription: string
}

export async function ThreadPage({
  page,
  title,
  emptyTitle,
  emptyDescription,
}: ThreadPageProps) {
  const {
    view,
    mailboxes,
    everyMailbox,
    search,
    hasMore,
    drafts = [],
    isRelayFolder = false,
    timeZone,
  } = page
  const [groups, draftItems] = await Promise.all([
    groupThreads(page),
    toDraftItems(drafts, timeZone),
  ])

  return (
    <MailDesk
      title={title}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      view={view}
      pageSearch={search}
      pageResults={{ groups, hasMore }}
      drafts={draftItems}
      mailboxes={mailboxes}
      everyMailbox={everyMailbox}
      isRelayFolder={isRelayFolder}
      hasCategories={isInboxView(view)}
      timeZone={timeZone}
    />
  )
}
