"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { AuthErrorMessageKey } from "@/modules/auth/@types"
import { signUpAction } from "@/modules/auth/server/actions"
import {
  signUpSchema,
  type SignUpValues,
} from "@/modules/auth/validators/sign-up"

type SignUpDefaults = Pick<SignUpValues, "name" | "email">

export function useSignUp({ name, email }: SignUpDefaults) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<AuthErrorMessageKey | null>(null)

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name, email, password: "" },
    mode: "onTouched",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await signUpAction(values)
      if (!result || result.ok) return

      setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return { form, onSubmit, isPending, formError }
}
