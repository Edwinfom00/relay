import { getFormatter, getTranslations } from "next-intl/server"
import { MAILBOX_NAME_MAX_LENGTH } from "@/db/mailbox-schema"
import { mailDomain } from "@/lib/mail-domain"
import { firstSyncStart } from "@/modules/accounts/server"
import { PERSONAL_MAIL_DOMAINS } from "@/modules/onboarding/constants/mail-providers"
import { requireConnectedMailbox } from "@/modules/onboarding/server/require-connected-mailbox"
import { ImportSection } from "@/modules/onboarding/ui/components/import-section"
import { OnboardingStage } from "@/modules/onboarding/ui/components/onboarding-stage"
import { getPreferences } from "@/modules/preferences/server"
import { isSyncedProvider } from "@/server/providers/mailbox-source"

export async function ImportView() {
  const { actor, connected } = await requireConnectedMailbox()
  const [preferences, format, providerName] = await Promise.all([
    getPreferences(actor.userId),
    getFormatter(),
    getTranslations("common.mailProviders"),
  ])
  const { address, provider, name, importsOlderMail } = connected
  const domain = mailDomain(address)
  const suggestedName = PERSONAL_MAIL_DOMAINS[provider]?.test(domain)
    ? providerName(provider)
    : domain

  return (
    <OnboardingStage step="import">
      <ImportSection
        address={address}
        provider={provider}
        startLabel={format.dateTime(firstSyncStart(), {
          day: "numeric",
          month: "short",
          timeZone: preferences?.timeZone,
        })}
        isSupported={isSyncedProvider(provider)}
        defaultValues={{
          name: name ?? suggestedName.slice(0, MAILBOX_NAME_MAX_LENGTH),
          importsOlderMail,
        }}
      />
    </OnboardingStage>
  )
}
