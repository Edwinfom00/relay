import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { findSection } from "@/lib/mail-sections"
import type { InboxSearchParams } from "@/modules/inbox/@types"
import { getMailboxPage } from "@/modules/inbox/server/queries"
import { ScheduledView } from "@/modules/inbox/ui/views/scheduled-view"
import { ThreadPage } from "@/modules/inbox/ui/components/thread-page"

type MailboxViewProps = {
  params: Promise<{ mailboxId: string; section?: string }>
  searchParams: InboxSearchParams
}

export async function MailboxView({ params, searchParams }: MailboxViewProps) {
  const { mailboxId, section: name = "inbox" } = await params
  const section = findSection(name)
  if (!section) notFound()
  if (section === "scheduled") return <ScheduledView mailboxId={mailboxId} />

  const [page, t] = await Promise.all([
    getMailboxPage(mailboxId, section, searchParams),
    getTranslations(`inbox.sections.${section}`),
  ])

  return (
    <ThreadPage
      page={page}
      title={t("title")}
      emptyTitle={t("emptyTitle")}
      emptyDescription={t("emptyDescription")}
    />
  )
}
