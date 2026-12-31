import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { InboxSkeleton } from "@/modules/inbox/ui/components/inbox-skeleton"
import { FolderView } from "@/modules/inbox/ui/views/folder-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("inbox")
  return { title: t("folder.title") }
}

export default function Page({
  params,
  searchParams,
}: PageProps<"/folders/[folderId]">) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<InboxSkeleton />}>
        <FolderView params={params} searchParams={searchParams} />
      </Suspense>
    </ErrorBoundary>
  )
}
