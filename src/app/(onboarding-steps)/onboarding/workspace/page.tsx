import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { StepSkeleton } from "@/modules/onboarding/ui/components/step-skeleton"
import { WorkspaceView } from "@/modules/onboarding/ui/views/workspace-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("onboarding.workspace")
  return { title: t("metaTitle") }
}

export default function Page() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<StepSkeleton step="workspace" />}>
        <WorkspaceView />
      </Suspense>
    </ErrorBoundary>
  )
}
