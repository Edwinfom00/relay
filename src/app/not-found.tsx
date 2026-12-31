import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { NotFoundView } from "@/modules/site/ui/views/not-found-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("site.notFound")
  return { title: t("metaTitle") }
}

export default function NotFound() {
  return (
    <ErrorBoundary>
      <Suspense>
        <NotFoundView />
      </Suspense>
    </ErrorBoundary>
  )
}
