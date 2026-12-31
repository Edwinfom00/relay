import "server-only"
import {
  MAIL_PROVIDERS,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import type { ProviderRecognition } from "@/modules/onboarding/@types"
import {
  MAIL_HOST_SUFFIXES,
  PERSONAL_MAIL_DOMAINS,
} from "@/modules/onboarding/constants/mail-providers"
import { lookUpMailHosts } from "@/server/providers/mail-routing"

function providerForHosts(hosts: string[]): MailProvider {
  const match = MAIL_PROVIDERS.find((provider) =>
    MAIL_HOST_SUFFIXES[provider]?.some((suffix) =>
      hosts.some((host) => host.endsWith(suffix))
    )
  )
  return match ?? "imap"
}

export async function recognizeProvider(
  domain: string
): Promise<ProviderRecognition> {
  const personalProvider = MAIL_PROVIDERS.find((provider) =>
    PERSONAL_MAIL_DOMAINS[provider]?.test(domain)
  )
  if (personalProvider) return { status: "found", provider: personalProvider }

  const result = await lookUpMailHosts(domain)
  if (result.status === "none") return { status: "no-mail" }
  if (result.status === "unavailable") return { status: "unknown" }
  return { status: "found", provider: providerForHosts(result.hosts) }
}
