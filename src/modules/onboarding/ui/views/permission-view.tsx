import { getMailbox } from "@/modules/accounts/server"
import {
  ACCESS_ISSUE_PARAM,
  ACCESS_ISSUES,
} from "@/modules/onboarding/constants/mail-access"
import {
  hasGoogleSignIn,
  suggestMailServer,
} from "@/modules/onboarding/server/mail-access"
import {
  requireMailChoice,
  type MailChoice,
} from "@/modules/onboarding/server/require-mail-choice"
import { ConnectedAccess } from "@/modules/onboarding/ui/components/connected-access"
import { MailServerSection } from "@/modules/onboarding/ui/components/mail-server-section"
import { OnboardingStage } from "@/modules/onboarding/ui/components/onboarding-stage"
import { RequestAccessSection } from "@/modules/onboarding/ui/components/request-access-section"

type SearchParams = Record<string, string | string[] | undefined>

type PermissionViewProps = {
  searchParams: Promise<SearchParams>
}

async function renderAccess(
  choice: MailChoice,
  params: SearchParams,
  isAccessLost: boolean
) {
  const { address, provider } = choice
  const returnedIssue = ACCESS_ISSUES.find(
    (issue) => issue === params[ACCESS_ISSUE_PARAM]
  )
  if (provider === "yahoo" || provider === "imap") {
    return (
      <MailServerSection
        address={address}
        provider={provider}
        defaultValues={await suggestMailServer(choice)}
      />
    )
  }
  return (
    <RequestAccessSection
      address={address}
      provider={provider}
      issue={returnedIssue ?? (isAccessLost ? "accessLost" : undefined)}
      isGoogleSignIn={provider === "gmail" && (await hasGoogleSignIn())}
    />
  )
}

export async function PermissionView({ searchParams }: PermissionViewProps) {
  const [{ actor, choice, mailboxId }, params] = await Promise.all([
    requireMailChoice(),
    searchParams,
  ])
  const connected = mailboxId ? await getMailbox(actor, mailboxId) : undefined
  const isAccessLost = connected?.status === "access-lost"

  return (
    <OnboardingStage step="permission">
      {connected && !isAccessLost ? (
        <ConnectedAccess
          address={connected.address}
          provider={connected.provider}
          requestedAddress={choice.address}
        />
      ) : (
        await renderAccess(choice, params, isAccessLost)
      )}
    </OnboardingStage>
  )
}
