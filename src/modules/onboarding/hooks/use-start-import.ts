"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { OnboardingErrorMessageKey } from "@/modules/onboarding/@types"
import { startImportAction } from "@/modules/onboarding/server/actions"
import {
  startImportSchema,
  type StartImportValues,
} from "@/modules/onboarding/validators/start-import"

export function useStartImport(defaultValues: StartImportValues) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )
  const form = useForm<StartImportValues>({
    resolver: zodResolver(startImportSchema),
    defaultValues,
    mode: "onTouched",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)
  const [name, importsOlderMail] = useWatch({
    control: form.control,
    name: ["name", "importsOlderMail"],
  })

  function selectOlderMail(isIncluded: boolean) {
    form.setValue("importsOlderMail", isIncluded, { shouldDirty: true })
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await startImportAction(values)
      if (!result || result.ok) return

      setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return {
    form,
    name,
    importsOlderMail,
    selectOlderMail,
    onSubmit,
    isPending,
    formError,
  }
}
