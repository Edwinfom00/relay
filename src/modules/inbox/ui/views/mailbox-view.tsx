import { getTranslations } from "next-intl/server"
import type { InboxSearchParams } from "@/modules/inbox/@types"
import { getMailboxInbox } from "@/modules/inbox/server/queries"
import { ThreadPage } from "@/modules/inbox/ui/components/thread-page"

type MailboxViewProps = {
  params: Promise<{ mailboxId: string }>
  searchParams: InboxSearchParams
}

export async function MailboxView({ params, searchParams }: MailboxViewProps) {
  const { mailboxId } = await params
  const [page, t] = await Promise.all([
    getMailboxInbox(mailboxId, searchParams),
    getTranslations("inbox.sections.inbox"),
  ])

  return (
    <ThreadPage
      isInbox
      page={page}
      title={page.name}
      emptyTitle={t("emptyTitle")}
      emptyDescription={t("emptyDescription")}
    />
  )
}
