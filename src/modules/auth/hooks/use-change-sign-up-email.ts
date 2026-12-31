"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import { changeSignUpEmailAction } from "@/modules/auth/server/actions"

export function useChangeSignUpEmail() {
  const translate = useAuthMessage()
  const [isPending, startTransition] = useTransition()

  function changeEmail() {
    startTransition(async () => {
      const result = await changeSignUpEmailAction()
      if (!result || result.ok) return
      toast.error(translate(result.message))
    })
  }

  return { changeEmail, isPending }
}
