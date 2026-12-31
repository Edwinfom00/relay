"use client"

import { useEffect, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import { detectTimeZone } from "@/lib/time-zone"
import type { OnboardingErrorMessageKey } from "@/modules/onboarding/@types"
import { completeProfileAction } from "@/modules/onboarding/server/actions"
import {
  completeProfileSchema,
  type CompleteProfileValues,
} from "@/modules/onboarding/validators/complete-profile"

export function useCompleteProfile(defaultValues: CompleteProfileValues) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )

  const form = useForm<CompleteProfileValues>({
    resolver: zodResolver(completeProfileSchema),
    defaultValues,
    mode: "onTouched",
  })
  const { getValues, setValue } = form
  const applyFieldErrors = useApplyFieldErrors(form.setError)
  const name = useWatch({ control: form.control, name: "name" })
  const timeZone = useWatch({ control: form.control, name: "timeZone" })

  useEffect(() => {
    if (!getValues("timeZone")) setValue("timeZone", detectTimeZone())
  }, [getValues, setValue])

  function selectTimeZone(nextTimeZone: string) {
    setValue("timeZone", nextTimeZone, {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await completeProfileAction(values)
      if (!result || result.ok) return

      setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return { form, name, timeZone, selectTimeZone, onSubmit, isPending, formError }
}
