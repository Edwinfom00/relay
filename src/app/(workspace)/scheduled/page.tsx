import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { InboxSkeleton } from "@/modules/inbox/ui/components/inbox-skeleton"
import { ScheduledView } from "@/modules/inbox/ui/views/scheduled-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("inbox.sections.scheduled")
  return { title: t("title") }
}

export default function Page() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<InboxSkeleton />}>
        <ScheduledView />
      </Suspense>
    </ErrorBoundary>
  )
}
