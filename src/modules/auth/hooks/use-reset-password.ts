"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { AuthErrorMessageKey } from "@/modules/auth/@types"
import { AUTH_ERROR_MESSAGES } from "@/modules/auth/constants"
import { resetPasswordAction } from "@/modules/auth/server/actions"
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/modules/auth/validators/reset-password"

export function useResetPassword(token: string) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<AuthErrorMessageKey | null>(null)
  const [isSaved, setIsSaved] = useState(false)

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "", confirmation: "" },
    mode: "onTouched",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await resetPasswordAction(values)
      if (!result) return
      if (result.ok) {
        setIsSaved(true)
        form.reset()
        return
      }

      setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return {
    form,
    onSubmit,
    isPending,
    formError,
    isSaved,
    isLinkInvalid: formError === AUTH_ERROR_MESSAGES.resetLinkInvalid,
  }
}
