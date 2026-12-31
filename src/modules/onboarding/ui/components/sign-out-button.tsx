"use client"

import { useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type SignOutButtonProps = {
  signOut: () => Promise<{ ok: boolean }>
}

export function SignOutButton({ signOut }: SignOutButtonProps) {
  const t = useTranslations()
  const [isPending, startTransition] = useTransition()

  function handleSignOut() {
    startTransition(async () => {
      const result = await signOut()
      if (result && !result.ok) toast.error(t("auth.errors.signOutFailed"))
    })
  }

  return (
    <Button
      variant="outline"
      className="rounded-md"
      disabled={isPending}
      onClick={handleSignOut}
    >
      {isPending && <Spinner data-icon="inline-start" />}
      {t("onboarding.signOut")}
    </Button>
  )
}
