import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { ProfileSkeleton } from "@/modules/onboarding/ui/components/profile-skeleton"
import { ProfileView } from "@/modules/onboarding/ui/views/profile-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("onboarding.profile")
  return { title: t("metaTitle") }
}

export default function Page() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileView />
      </Suspense>
    </ErrorBoundary>
  )
}
