"use client"

import { useState, useTransition } from "react"
import { useReloadRestoredPage } from "@/hooks/use-reload-restored-page"
import type { OnboardingErrorMessageKey } from "@/modules/onboarding/@types"
import { requestAccessAction } from "@/modules/onboarding/server/actions"

export function useRequestAccess() {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )

  useReloadRestoredPage()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    startTransition(async () => {
      const result = await requestAccessAction()
      if (result && !result.ok) setFormError(result.message)
    })
  }

  return { onSubmit, isPending, formError }
}
