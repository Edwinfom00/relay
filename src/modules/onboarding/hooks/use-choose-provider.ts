"use client"

import { useEffect, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import { mailDomain } from "@/lib/mail-domain"
import type { OnboardingErrorMessageKey } from "@/modules/onboarding/@types"
import { useRecognizedProvider } from "@/hooks/use-recognized-provider"
import {
  chooseProviderAction,
  recognizeProviderAction,
} from "@/modules/onboarding/server/actions"
import {
  chooseProviderSchema,
  type ChooseProviderInput,
  type ChooseProviderValues,
} from "@/modules/onboarding/validators/choose-provider"

type PickedProvider = {
  domain: string
  provider: MailProvider
}

export function useChooseProvider(defaultValues: ChooseProviderInput) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<OnboardingErrorMessageKey | null>(
    null
  )
  const [picked, setPicked] = useState<PickedProvider | null>(
    defaultValues.mailProvider && {
      domain: mailDomain(defaultValues.mailAddress),
      provider: defaultValues.mailProvider,
    }
  )

  const form = useForm<ChooseProviderInput, unknown, ChooseProviderValues>({
    resolver: zodResolver(chooseProviderSchema),
    defaultValues,
    mode: "onSubmit",
  })
  const { setValue, clearErrors } = form
  const applyFieldErrors = useApplyFieldErrors(form.setError)
  const mailAddress = useWatch({ control: form.control, name: "mailAddress" })
  const domain = mailDomain(mailAddress)
  const recognition = useRecognizedProvider(
    mailAddress,
    recognizeProviderAction
  )
  const recognizedProvider =
    recognition.status === "found" ? recognition.provider : null
  const isPicked = picked?.domain === domain
  const provider = isPicked ? picked.provider : recognizedProvider

  useEffect(() => {
    setValue("mailProvider", provider)
    clearErrors("mailProvider")
  }, [provider, setValue, clearErrors])

  function pickProvider(nextProvider: MailProvider) {
    setPicked({ domain, provider: nextProvider })
    setFormError(null)
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    startTransition(async () => {
      const result = await chooseProviderAction(values)
      if (!result || result.ok) return

      if (!result.fieldErrors) setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return {
    form,
    mailAddress,
    domain,
    provider,
    isPicked: isPicked && picked.provider !== recognizedProvider,
    recognition,
    pickProvider,
    onSubmit,
    isPending,
    formError,
  }
}
