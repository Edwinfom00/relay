"use client"

import { useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

export type SignOutAction = () => Promise<{ ok: boolean }>

export function useSignOut(signOutAction: SignOutAction) {
  const t = useTranslations("auth.errors")
  const [isPending, startTransition] = useTransition()

  function signOut() {
    startTransition(async () => {
      const result = await signOutAction()
      if (result && !result.ok) toast.error(t("signOutFailed"))
    })
  }

  return { signOut, isPending }
}
