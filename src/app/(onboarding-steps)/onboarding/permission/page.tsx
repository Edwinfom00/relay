import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { StepSkeleton } from "@/modules/onboarding/ui/components/step-skeleton"
import { PermissionView } from "@/modules/onboarding/ui/views/permission-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("onboarding.permission")
  return { title: t("metaTitle") }
}

export default function Page({
  searchParams,
}: PageProps<"/onboarding/permission">) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<StepSkeleton step="permission" />}>
        <PermissionView searchParams={searchParams} />
      </Suspense>
    </ErrorBoundary>
  )
}
