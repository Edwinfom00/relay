"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import {
  addressFromName,
  normalizeAddressInput,
} from "@/lib/workspace-address"
import type { OnboardingErrorMessageKey } from "@/modules/onboarding/@types"
import type { WorkspaceChoice } from "@/modules/onboarding/constants/workspace-choices"
import { chooseWorkspaceAction } from "@/modules/onboarding/server/actions"
import {
  chooseWorkspaceSchema,
  type ChooseWorkspaceValues,
} from "@/modules/onboarding/validators/choose-workspace"

const CHOICE_FIELDS = {
  create: "organizationName",
  join: "invitationCode",
} as const

export function useChooseWorkspace(defaultValues: ChooseWorkspaceValues) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )

  const form = useForm<ChooseWorkspaceValues>({
    resolver: zodResolver(chooseWorkspaceSchema),
    defaultValues,
    mode: "onSubmit",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)
  const [choice, organizationName, address, logo, invitationCode] = useWatch({
    control: form.control,
    name: ["choice", "organizationName", "address", "logo", "invitationCode"],
  })
  const [isAddressCustom, setIsAddressCustom] = useState(
    !!defaultValues.address
  )

  function clearErrors() {
    form.clearErrors()
    setFormError(null)
  }

  function selectChoice(nextChoice: WorkspaceChoice) {
    if (nextChoice === choice) return
    form.setValue("choice", nextChoice, { shouldDirty: true })
    clearErrors()
    if (nextChoice === "personal") return
    window.requestAnimationFrame(() => form.setFocus(CHOICE_FIELDS[nextChoice]))
  }

  function changeName(name: string) {
    form.setValue("organizationName", name, { shouldDirty: true })
    form.clearErrors("organizationName")
    if (isAddressCustom) return
    form.setValue("address", addressFromName(name), { shouldDirty: true })
    form.clearErrors("address")
  }

  function changeAddress(text: string) {
    const nextAddress = normalizeAddressInput(text)
    setIsAddressCustom(nextAddress !== "")
    form.setValue("address", nextAddress, { shouldDirty: true })
    form.clearErrors("address")
  }

  function selectLogo(nextLogo: string) {
    form.setValue("logo", nextLogo, { shouldDirty: true })
  }

  function changeInvitationCode(code: string) {
    form.setValue("invitationCode", code, { shouldDirty: true })
    clearErrors()
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await chooseWorkspaceAction(values)
      if (!result || result.ok) return

      if (!result.fieldErrors) setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return {
    form,
    choice,
    organizationName,
    address,
    logo,
    invitationCode,
    selectChoice,
    changeName,
    changeAddress,
    selectLogo,
    changeInvitationCode,
    onSubmit,
    isPending,
    formError,
  }
}
