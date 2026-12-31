import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { OnboardingSkeleton } from "@/modules/onboarding/ui/components/onboarding-skeleton"
import { OnboardingView } from "@/modules/onboarding/ui/views/onboarding-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("onboarding")
  return { title: t("metaTitle") }
}

export default function Page() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<OnboardingSkeleton />}>
        <OnboardingView />
      </Suspense>
    </ErrorBoundary>
  )
}
