"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { AuthErrorMessageKey } from "@/modules/auth/@types"
import { useResendCooldown } from "@/modules/auth/hooks/use-resend-cooldown"
import { requestPasswordResetAction } from "@/modules/auth/server/actions"
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/modules/auth/validators/forgot-password"

export function useForgotPassword() {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<AuthErrorMessageKey | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const { secondsLeft, startCooldown } = useResendCooldown(false)

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await requestPasswordResetAction(values)
      if (!result) return
      if (result.ok) {
        setSentTo(values.email)
        startCooldown()
        return
      }

      setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  function editEmail() {
    setSentTo(null)
    setFormError(null)
  }

  return {
    form,
    onSubmit,
    isPending,
    formError,
    sentTo,
    secondsLeft,
    editEmail,
  }
}
