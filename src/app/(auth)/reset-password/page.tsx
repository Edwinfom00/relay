import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { AuthErrorState } from "@/modules/auth/ui/components/auth-error-state"
import { AuthFormSkeleton } from "@/modules/auth/ui/components/auth-form-skeleton"
import { ResetPasswordView } from "@/modules/auth/ui/views/reset-password-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.resetPassword")
  return { title: t("metaTitle") }
}

export default function Page({ searchParams }: PageProps<"/reset-password">) {
  return (
    <ErrorBoundary fallback={<AuthErrorState />}>
      <Suspense
        fallback={<AuthFormSkeleton fieldCount={2} hasProviders={false} />}
      >
        <ResetPasswordView searchParams={searchParams} />
      </Suspense>
    </ErrorBoundary>
  )
}
