import { Suspense } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { AuthErrorState } from "@/modules/auth/ui/components/auth-error-state"
import { AuthFormSkeleton } from "@/modules/auth/ui/components/auth-form-skeleton"
import { SignInView } from "@/modules/auth/ui/views/sign-in-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.signIn")
  return { title: t("metaTitle") }
}

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return (
    <ErrorBoundary fallback={<AuthErrorState />}>
      <Suspense fallback={<AuthFormSkeleton />}>
        <SignInView searchParams={searchParams} />
      </Suspense>
    </ErrorBoundary>
  )
}
