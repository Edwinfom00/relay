import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { InboxSkeleton } from "@/modules/inbox/ui/components/inbox-skeleton"
import { MailboxView } from "@/modules/inbox/ui/views/mailbox-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("inbox")
  return { title: t("mailboxTitle") }
}

export default function Page({
  params,
  searchParams,
}: PageProps<"/mailboxes/[mailboxId]/[section]">) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<InboxSkeleton />}>
        <MailboxView params={params} searchParams={searchParams} />
      </Suspense>
    </ErrorBoundary>
  )
}
