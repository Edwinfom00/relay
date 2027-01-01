import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { InboxSkeleton } from "@/modules/inbox/ui/components/inbox-skeleton"
import { InboxView } from "@/modules/inbox/ui/views/inbox-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("inbox.sections.needs-reply")
  return { title: t("title") }
}

export default function Page({ searchParams }: PageProps<"/needs-reply">) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<InboxSkeleton />}>
        <InboxView section="needs-reply" searchParams={searchParams} />
      </Suspense>
    </ErrorBoundary>
  )
}
