import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { AuthErrorState } from "@/modules/auth/ui/components/auth-error-state"
import { AuthFormSkeleton } from "@/modules/auth/ui/components/auth-form-skeleton"
import { ForgotPasswordView } from "@/modules/auth/ui/views/forgot-password-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.forgotPassword")
  return { title: t("metaTitle") }
}

export default function Page() {
  return (
    <ErrorBoundary fallback={<AuthErrorState />}>
      <Suspense
        fallback={<AuthFormSkeleton fieldCount={1} hasProviders={false} />}
      >
        <ForgotPasswordView />
      </Suspense>
    </ErrorBoundary>
  )
}
