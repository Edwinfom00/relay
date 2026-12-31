"use client"

import { useTranslations } from "next-intl"
import type {
  AccessIssue,
  OAuthMailProvider,
} from "@/modules/onboarding/constants/mail-access"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"
import { useRequestAccess } from "@/modules/onboarding/hooks/use-request-access"
import type { CouplingState } from "@/modules/onboarding/ui/components/access-coupling"
import { AccessStage } from "@/modules/onboarding/ui/components/access-stage"
import { RequestAccessForm } from "@/modules/onboarding/ui/components/request-access-form"

type RequestAccessSectionProps = {
  address: string
  provider: OAuthMailProvider
  issue?: AccessIssue
  isGoogleSignIn: boolean
}

export function RequestAccessSection({
  address,
  provider,
  issue,
  isGoogleSignIn,
}: RequestAccessSectionProps) {
  const t = useTranslations("onboarding.permission")
  const providerName = useTranslations("common.mailProviders")
  const translate = useOnboardingMessage()
  const request = useRequestAccess()
  const issueMessage =
    issue && t(`issues.${issue}`, { provider: providerName(provider) })
  const message = request.isPending
    ? undefined
    : (translate(request.formError) ?? issueMessage)

  function resolveCouplingState(): CouplingState {
    if (request.isPending) return "checking"
    return message ? "refused" : "apart"
  }

  return (
    <AccessStage
      title={t("title")}
      provider={provider}
      couplingState={resolveCouplingState()}
    >
      <RequestAccessForm
        address={address}
        provider={provider}
        note={isGoogleSignIn ? t("googleSignIn") : undefined}
        message={message}
        isPending={request.isPending}
        onSubmit={request.onSubmit}
      />
    </AccessStage>
  )
}
