import type { MailProvider } from "@/components/shared/mail-provider-icon"

export const ACCESS_ISSUES = [
  "cancelled",
  "adminApproval",
  "missingScope",
  "noMailbox",
  "alreadyConnected",
  "accessLost",
  "failed",
] as const

export type AccessIssue = (typeof ACCESS_ISSUES)[number]

export const ACCESS_ISSUE_PARAM = "issue"

export const MAIL_CALLBACK_PATH = "/api/mailboxes/callback"

export const IMAP_PORTS = ["993", "143"] as const

export type ImapPort = (typeof IMAP_PORTS)[number]

export const DEFAULT_IMAP_PORT: ImapPort = "993"

export const YAHOO_IMAP_HOST = "imap.mail.yahoo.com"

export const YAHOO_SECURITY_URL = "https://login.yahoo.com/account/security"

export const MAIL_HOST_MAX_LENGTH = 253

export const MAIL_LOGIN_MAX_LENGTH = 256

export type AccessMethod = "oauth" | "password"

export const ACCESS_METHODS: Record<MailProvider, AccessMethod> = {
  gmail: "oauth",
  outlook: "oauth",
  yahoo: "password",
  imap: "password",
}

export type PasswordMailProvider = Extract<MailProvider, "yahoo" | "imap">

export type OAuthMailProvider = Exclude<MailProvider, PasswordMailProvider>

export const MAIL_HOST_PATTERN =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])$/

export const MAIL_LOGIN_PATTERN = /^[^\r\n\0]*$/

export function isPasswordProvider(
  provider: MailProvider | null
): provider is PasswordMailProvider {
  return provider !== null && ACCESS_METHODS[provider] === "password"
}
