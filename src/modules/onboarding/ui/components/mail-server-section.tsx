"use client"

import { useTranslations } from "next-intl"
import type { PasswordMailProvider } from "@/modules/onboarding/constants/mail-access"
import { useConnectMailServer } from "@/modules/onboarding/hooks/use-connect-mail-server"
import type { CouplingState } from "@/modules/onboarding/ui/components/access-coupling"
import { AccessStage } from "@/modules/onboarding/ui/components/access-stage"
import { MailServerForm } from "@/modules/onboarding/ui/components/mail-server-form"
import type { ConnectMailServerValues } from "@/modules/onboarding/validators/connect-mail-server"

type MailServerSectionProps = {
  address: string
  provider: PasswordMailProvider
  defaultValues: ConnectMailServerValues
}

export function MailServerSection({
  address,
  provider,
  defaultValues,
}: MailServerSectionProps) {
  const t = useTranslations("onboarding.permission")
  const connection = useConnectMailServer(defaultValues)
  const { errors } = connection.form.formState

  function resolveCouplingState(): CouplingState {
    if (connection.isPending) return "checking"
    const isRefused = !!connection.formError || Object.keys(errors).length > 0
    return isRefused ? "refused" : "apart"
  }

  return (
    <AccessStage
      title={t("title")}
      provider={provider}
      couplingState={resolveCouplingState()}
      typedLength={connection.password.length}
    >
      <MailServerForm {...connection} address={address} provider={provider} />
    </AccessStage>
  )
}
