"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { AuthHeader } from "@/modules/auth/ui/components/auth-header"
import { EnvelopeMascot } from "@/modules/auth/ui/components/envelope-mascot"

type AuthErrorStateProps = {
  retry?: () => void
}

function reloadPage() {
  window.location.reload()
}

export function AuthErrorState({ retry = reloadPage }: AuthErrorStateProps) {
  const t = useTranslations("auth.failure")

  return (
    <div role="alert" className="flex flex-col items-start gap-6">
      <EnvelopeMascot mood="worried" />
      <AuthHeader title={t("title")} description={t("description")} />
      <div className="flex flex-wrap gap-2.5">
        <Button className="h-10 rounded-md px-4" onClick={() => retry()}>
          {t("retry")}
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-md px-4"
          nativeButton={false}
          render={<Link href={AUTH_ROUTES.signIn} />}
        >
          {t("signIn")}
        </Button>
      </div>
    </div>
  )
}
