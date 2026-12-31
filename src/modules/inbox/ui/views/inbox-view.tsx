import { getTranslations } from "next-intl/server"
import type { MailSection } from "@/lib/mail-sections"
import { getInbox } from "@/modules/inbox/server/queries"
import { ThreadPage } from "@/modules/inbox/ui/components/thread-page"

type InboxViewProps = {
  section: MailSection
}

export async function InboxView({ section }: InboxViewProps) {
  const [page, t] = await Promise.all([
    getInbox(section),
    getTranslations(`inbox.sections.${section}`),
  ])

  return (
    <ThreadPage
      page={page}
      title={t("title")}
      emptyTitle={t("emptyTitle")}
      emptyDescription={t("emptyDescription")}
      isOutgoing={section === "sent" || section === "drafts"}
    />
  )
}
