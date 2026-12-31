"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { ShellErrorMessageKey } from "@/modules/shell/@types"
import { joinWorkspaceAction } from "@/modules/shell/server/actions"
import {
  joinWorkspaceSchema,
  type JoinWorkspaceValues,
} from "@/modules/shell/validators/join-workspace"

export function useJoinWorkspace() {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<ShellErrorMessageKey | null>(null)
  const form = useForm<JoinWorkspaceValues>({
    resolver: zodResolver(joinWorkspaceSchema),
    defaultValues: { invitationCode: "" },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)

  function changeCode(code: string) {
    form.setValue("invitationCode", code, { shouldDirty: true })
    form.clearErrors("invitationCode")
    setFormError(null)
  }

  function reset() {
    form.reset()
    setFormError(null)
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await joinWorkspaceAction(values)
      if (!result || result.ok) return

      if (!result.fieldErrors) setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return { form, changeCode, onSubmit, reset, isPending, formError }
}
