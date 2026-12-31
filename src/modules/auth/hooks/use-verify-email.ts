"use client"

import { useEffect, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { AuthErrorMessageKey } from "@/modules/auth/@types"
import { AUTH_ROUTES, VERIFIED_PAUSE_MS } from "@/modules/auth/constants"
import { verifyEmailAction } from "@/modules/auth/server/actions"
import {
  verifyEmailSchema,
  type VerifyEmailValues,
} from "@/modules/auth/validators/verify-email"

export function useVerifyEmail() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<AuthErrorMessageKey | null>(null)
  const [isVerified, setIsVerified] = useState(false)

  const form = useForm<VerifyEmailValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { code: "" },
    mode: "onSubmit",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)

  useEffect(() => {
    if (!isVerified) return
    const timer = setTimeout(
      () => router.replace(AUTH_ROUTES.afterSignIn),
      VERIFIED_PAUSE_MS
    )
    return () => clearTimeout(timer)
  }, [isVerified, router])

  const { setFocus } = form

  useEffect(() => {
    if (formError && !isPending) setFocus("code")
  }, [formError, isPending, setFocus])

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await verifyEmailAction(values)
      if (!result) return
      if (result.ok) {
        setIsVerified(true)
        return
      }

      form.reset()
      setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  function clearCode() {
    form.reset()
    setFormError(null)
  }

  return {
    form,
    onSubmit,
    isPending,
    formError,
    isVerified,
    clearCode,
    dismissError: () => setFormError(null),
  }
}
