import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { StepSkeleton } from "@/modules/onboarding/ui/components/step-skeleton"
import { SynchronizationView } from "@/modules/onboarding/ui/views/synchronization-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("onboarding.synchronization")
  return { title: t("metaTitle") }
}

export default function Page() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<StepSkeleton step="synchronization" />}>
        <SynchronizationView />
      </Suspense>
    </ErrorBoundary>
  )
}
