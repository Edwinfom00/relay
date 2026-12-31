"use client"

import { useEffect, useState, useTransition } from "react"
import type { OnboardingErrorMessageKey } from "@/modules/onboarding/@types"
import { requestAccessAction } from "@/modules/onboarding/server/actions"

export function useRequestAccess() {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )

  useEffect(() => {
    function reloadRestoredPage(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload()
    }
    window.addEventListener("pageshow", reloadRestoredPage)
    return () => window.removeEventListener("pageshow", reloadRestoredPage)
  }, [])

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
