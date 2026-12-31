"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import { useWorkspaceAddress } from "@/hooks/use-workspace-address"
import {
  addressFromName,
  normalizeAddressInput,
} from "@/lib/workspace-address"
import { DEFAULT_WORKSPACE_LOGO } from "@/lib/workspace-logo"
import type { ShellErrorMessageKey } from "@/modules/shell/@types"
import {
  checkNewWorkspaceAddressAction,
  createWorkspaceAction,
} from "@/modules/shell/server/actions"
import {
  createWorkspaceSchema,
  type CreateWorkspaceValues,
} from "@/modules/shell/validators/create-workspace"

const DEFAULT_VALUES: CreateWorkspaceValues = {
  name: "",
  address: "",
  logo: DEFAULT_WORKSPACE_LOGO,
  connectsMailbox: true,
}

export function useCreateWorkspace() {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<ShellErrorMessageKey | null>(null)
  const [isAddressCustom, setIsAddressCustom] = useState(false)
  const form = useForm<CreateWorkspaceValues>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)
  const [name, address, logo, connectsMailbox] = useWatch({
    control: form.control,
    name: ["name", "address", "logo", "connectsMailbox"],
  })
  const availability = useWorkspaceAddress({
    address,
    isActive: true,
    scope: "new",
    check: checkNewWorkspaceAddressAction,
  })

  function changeName(nextName: string) {
    if (isAddressCustom) return
    form.setValue("address", addressFromName(nextName), { shouldDirty: true })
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

  function setConnectsMailbox(isNext: boolean) {
    form.setValue("connectsMailbox", isNext, { shouldDirty: true })
  }

  function reset() {
    form.reset()
    setFormError(null)
    setIsAddressCustom(false)
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await createWorkspaceAction(values)
      if (!result || result.ok) return

      if (!result.fieldErrors) setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return {
    form,
    name,
    address,
    logo,
    connectsMailbox,
    availability,
    changeName,
    changeAddress,
    selectLogo,
    setConnectsMailbox,
    onSubmit,
    reset,
    isPending,
    formError,
  }
}
