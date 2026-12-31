import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { InboxSkeleton } from "@/modules/inbox/ui/components/inbox-skeleton"
import { InboxView } from "@/modules/inbox/ui/views/inbox-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("inbox.sections.inbox")
  return { title: t("title") }
}

export default function Page({ searchParams }: PageProps<"/inbox">) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<InboxSkeleton />}>
        <InboxView section="inbox" searchParams={searchParams} />
      </Suspense>
    </ErrorBoundary>
  )
}
