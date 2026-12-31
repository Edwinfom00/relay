"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { AuthErrorMessageKey } from "@/modules/auth/@types"
import { signInAction } from "@/modules/auth/server/actions"
import {
  signInSchema,
  type SignInValues,
} from "@/modules/auth/validators/sign-in"

export function useSignIn() {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<AuthErrorMessageKey | null>(null)

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await signInAction(values)
      if (!result || result.ok) return

      setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return { form, onSubmit, isPending, formError }
}
