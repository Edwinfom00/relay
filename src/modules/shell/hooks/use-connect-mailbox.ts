"use client"

import { useEffect, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { useApplyFieldErrors } from "@/hooks/use-apply-field-errors"
import { useRecognizedProvider } from "@/hooks/use-recognized-provider"
import { useReloadRestoredPage } from "@/hooks/use-reload-restored-page"
import {
  DEFAULT_IMAP_PORT,
  isPasswordProvider,
  type AccessIssue,
  type ImapPort,
} from "@/lib/mail-access"
import { mailDomain } from "@/lib/mail-domain"
import { saveMailboxDraft, takeMailboxDraft } from "@/lib/mailbox-draft"
import type { ShellErrorMessageKey } from "@/modules/shell/@types"
import {
  connectMailboxAction,
  recognizeMailProviderAction,
} from "@/modules/shell/server/actions"
import {
  connectMailboxSchema,
  type ConnectMailboxInput,
  type ConnectMailboxValues,
} from "@/modules/shell/validators/connect-mailbox"

type PickedProvider = {
  domain: string
  provider: MailProvider
}

type UseConnectMailboxOptions = {
  issue?: AccessIssue
  onRetry: () => void
}

const DEFAULT_VALUES: ConnectMailboxInput = {
  mailAddress: "",
  mailProvider: null,
  name: "",
  importsOlderMail: true,
  host: "",
  port: DEFAULT_IMAP_PORT,
  username: "",
  password: "",
}

export function useConnectMailbox({
  issue,
  onRetry,
}: UseConnectMailboxOptions) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<ShellErrorMessageKey | null>(null)
  const [picked, setPicked] = useState<PickedProvider | null>(null)
  const [isPasswordVisible, setPasswordVisible] = useState(false)
  const form = useForm<ConnectMailboxInput, unknown, ConnectMailboxValues>({
    resolver: zodResolver(connectMailboxSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  })
  const { setValue, clearErrors, reset: resetForm } = form
  const applyFieldErrors = useApplyFieldErrors(form.setError)
  const [mailAddress, importsOlderMail, port] = useWatch({
    control: form.control,
    name: ["mailAddress", "importsOlderMail", "port"],
  })
  const domain = mailDomain(mailAddress)
  const recognition = useRecognizedProvider(
    mailAddress,
    recognizeMailProviderAction
  )
  const recognizedProvider =
    recognition.status === "found" ? recognition.provider : null
  const provider =
    picked?.domain === domain ? picked.provider : recognizedProvider

  useReloadRestoredPage()

  useEffect(() => {
    if (!issue) return
    const draft = takeMailboxDraft()
    if (draft) resetForm({ ...DEFAULT_VALUES, ...draft })
  }, [issue, resetForm])

  useEffect(() => {
    setValue("mailProvider", provider)
    clearErrors("mailProvider")
  }, [provider, setValue, clearErrors])

  function pickProvider(nextProvider: MailProvider) {
    setPicked({ domain, provider: nextProvider })
    setFormError(null)
  }

  function setOlderMail(isIncluded: boolean) {
    form.setValue("importsOlderMail", isIncluded, { shouldDirty: true })
  }

  function selectPort(nextPort: ImapPort) {
    form.setValue("port", nextPort, { shouldDirty: true })
    form.clearErrors("host")
  }

  function reset() {
    form.reset(DEFAULT_VALUES)
    setFormError(null)
    setPicked(null)
    setPasswordVisible(false)
  }

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    if (issue) onRetry()
    if (!isPasswordProvider(values.mailProvider)) {
      saveMailboxDraft({
        mailAddress: values.mailAddress,
        name: values.name ?? "",
        importsOlderMail: values.importsOlderMail,
      })
    }
    startTransition(async () => {
      const result = await connectMailboxAction(values)
      if (!result || result.ok) return

      if (!result.fieldErrors) setFormError(result.message)
      applyFieldErrors(result.fieldErrors)
    })
  })

  return {
    form,
    domain,
    mailAddress,
    provider,
    recognition,
    importsOlderMail,
    port,
    isPasswordVisible,
    pickProvider,
    setOlderMail,
    selectPort,
    setPasswordVisible,
    onSubmit,
    reset,
    isPending,
    formError,
  }
}
