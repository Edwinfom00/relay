import { getTranslations } from "next-intl/server"
import { getMailboxInbox } from "@/modules/inbox/server/queries"
import { ThreadPage } from "@/modules/inbox/ui/components/thread-page"

type MailboxViewProps = {
  params: Promise<{ mailboxId: string }>
}

export async function MailboxView({ params }: MailboxViewProps) {
  const { mailboxId } = await params
  const [page, t] = await Promise.all([
    getMailboxInbox(mailboxId),
    getTranslations("inbox.sections.inbox"),
  ])

  return (
    <ThreadPage
      page={page}
      title={page.name}
      emptyTitle={t("emptyTitle")}
      emptyDescription={t("emptyDescription")}
    />
  )
}
