import { groupThreads } from "@/modules/inbox/server/group-threads"
import type { ThreadPage as ThreadPageData } from "@/modules/inbox/server/queries"
import { MailDesk } from "./mail-desk"

type ThreadPageProps = {
  page: ThreadPageData
  title: string
  emptyTitle: string
  emptyDescription: string
  isOutgoing?: boolean
  isInbox?: boolean
}

export async function ThreadPage({
  page: { mailboxes, search, threads, hasMore, timeZone },
  title,
  emptyTitle,
  emptyDescription,
  isOutgoing = false,
  isInbox = false,
}: ThreadPageProps) {
  const groups = await groupThreads(
    { threads, timeZone },
    { isOutgoing, pinsStarred: isInbox }
  )

  return (
    <MailDesk
      title={title}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      appliedSearch={search}
      mailboxes={mailboxes}
      groups={groups}
      hasMore={hasMore}
      hasCategories={isInbox}
    />
  )
}
