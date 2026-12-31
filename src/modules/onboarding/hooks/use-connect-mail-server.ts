"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import type { OnboardingErrorMessageKey } from "@/modules/onboarding/@types"
import type { ImapPort } from "@/modules/onboarding/constants/mail-access"
import { connectMailServerAction } from "@/modules/onboarding/server/actions"
import {
  connectMailServerSchema,
  type ConnectMailServerValues,
} from "@/modules/onboarding/validators/connect-mail-server"

export function useConnectMailServer(defaultValues: ConnectMailServerValues) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )
  const [isPasswordVisible, setPasswordVisible] = useState(false)
  const [areDetailsRequested, setDetailsRequested] = useState(false)
  const form = useForm<ConnectMailServerValues>({
    resolver: zodResolver(connectMailServerSchema),
    defaultValues,
    mode: "onSubmit",
  })
  const applyFieldErrors = useApplyFieldErrors(form.setError)
  const [host, port, username, password] = useWatch({
    control: form.control,
    name: ["host", "port", "username", "password"],
  })

  function selectPort(nextPort: ImapPort) {
    form.setValue("port", nextPort, { shouldDirty: true })
    form.clearErrors("host")
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await connectMailServerAction(values)
      if (!result || result.ok) return

      if (!result.fieldErrors) setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return {
    form,
    host,
    port,
    username,
    password,
    selectPort,
    isPasswordVisible,
    togglePassword: () => setPasswordVisible((isVisible) => !isVisible),
    areDetailsShown: areDetailsRequested || !!form.formState.errors.username,
    showDetails: () => setDetailsRequested(true),
    onSubmit,
    isPending,
    formError,
  }
}
