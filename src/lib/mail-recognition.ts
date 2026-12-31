import type { MailProvider } from "@/components/shared/mail-provider-icon"

export type ProviderRecognition =
  | { status: "found"; provider: MailProvider }
  | { status: "no-mail" }
  | { status: "unknown" }
