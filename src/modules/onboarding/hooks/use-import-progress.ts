"use client"

import { useState, useTransition } from "react"
import { useQuery } from "@tanstack/react-query"
import type {
  ImportState,
  OnboardingActionResult,
  OnboardingErrorMessageKey,
} from "@/modules/onboarding/@types"
import {
  IMPORT_POLL_MS,
  LIVE_STATUSES,
} from "@/modules/onboarding/constants/sorting-line"
import {
  openInboxAction,
  readImportStateAction,
  restartImportAction,
} from "@/modules/onboarding/server/actions"

export function useImportProgress(initialState: ImportState) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )
  const { data: state, refetch } = useQuery({
    queryKey: ["onboarding", "import-state"],
    queryFn: async () => (await readImportStateAction()) ?? initialState,
    initialData: initialState,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: ({ state: { data } }) =>
      data && LIVE_STATUSES.includes(data.status) ? IMPORT_POLL_MS : false,
  })

  function run(action: () => Promise<OnboardingActionResult>) {
    setFormError(null)
    startTransition(async () => {
      const result = await action()
      if (!result) return
      if (!result.ok) setFormError(result.message)
      await refetch()
    })
  }

  return {
    state,
    isPending,
    formError,
    openInbox: () => run(openInboxAction),
    restart: () => run(restartImportAction),
  }
}
