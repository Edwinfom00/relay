import { getTranslations } from "next-intl/server"
import type { MailSection } from "@/lib/mail-sections"
import type { InboxSearchParams } from "@/modules/inbox/@types"
import { getInbox } from "@/modules/inbox/server/queries"
import { ThreadPage } from "@/modules/inbox/ui/components/thread-page"

type InboxViewProps = {
  section: MailSection
  searchParams: InboxSearchParams
}

export async function InboxView({ section, searchParams }: InboxViewProps) {
  const [page, t] = await Promise.all([
    getInbox(section, searchParams),
    getTranslations(`inbox.sections.${section}`),
  ])

  return (
    <ThreadPage
      page={page}
      title={t("title")}
      emptyTitle={t("emptyTitle")}
      emptyDescription={t("emptyDescription")}
      isInbox={section === "inbox"}
      isOutgoing={section === "sent" || section === "drafts"}
    />
  )
}
