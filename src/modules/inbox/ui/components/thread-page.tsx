import { groupThreads } from "@/modules/inbox/server/group-threads"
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
  const { view, mailboxes, search, hasMore } = page
  const groups = await groupThreads(page)

  return (
    <MailDesk
      title={title}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      view={view}
      pageSearch={search}
      pageResults={{ groups, hasMore }}
      mailboxes={mailboxes}
      hasCategories={isInboxView(view)}
    />
  )
}
