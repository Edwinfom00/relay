import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { AuthErrorState } from "@/modules/auth/ui/components/auth-error-state"
import { RedirectState } from "@/modules/auth/ui/components/redirect-state"
import { RedirectView } from "@/modules/auth/ui/views/redirect-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.redirect")
  return { title: t("metaTitle") }
}

export default function Page() {
  return (
    <ErrorBoundary fallback={<AuthErrorState />}>
      <Suspense fallback={<RedirectState />}>
        <RedirectView />
      </Suspense>
    </ErrorBoundary>
  )
}
