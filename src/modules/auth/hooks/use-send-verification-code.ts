"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import { useResendCooldown } from "@/modules/auth/hooks/use-resend-cooldown"
import { sendVerificationCodeAction } from "@/modules/auth/server/actions"

type SendVerificationCodeOptions = {
  hasActiveCode: boolean
  onSent: () => void
}

export function useSendVerificationCode({
  hasActiveCode,
  onSent,
}: SendVerificationCodeOptions) {
  const t = useTranslations("auth.verifyEmail")
  const translate = useAuthMessage()
  const [isPending, startTransition] = useTransition()
  const [hasCode, setHasCode] = useState(hasActiveCode)
  const { secondsLeft, startCooldown } = useResendCooldown(hasActiveCode)

  function sendCode() {
    startTransition(async () => {
      const result = await sendVerificationCodeAction()
      if (!result) return
      if (!result.ok) {
        toast.error(translate(result.message))
        return
      }

      setHasCode(true)
      startCooldown()
      onSent()
      toast.success(t("sent"))
    })
  }

  return { sendCode, isPending, hasCode, secondsLeft }
}
