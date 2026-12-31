"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"
import type { SocialProvider } from "@/modules/auth/@types"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import { socialSignInAction } from "@/modules/auth/server/actions"

export function useSocialSignIn() {
  const translate = useAuthMessage()
  const [isPending, startTransition] = useTransition()
  const [provider, setProvider] = useState<SocialProvider | null>(null)

  function signInWith(nextProvider: SocialProvider) {
    setProvider(nextProvider)
    startTransition(async () => {
      const result = await socialSignInAction({ provider: nextProvider })
      if (!result || result.ok) return
      toast.error(translate(result.message))
    })
  }

  return {
    signInWith,
    isPending,
    pendingProvider: isPending ? provider : null,
  }
}
