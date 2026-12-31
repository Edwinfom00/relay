import type { MailProvider } from "@/components/shared/mail-provider-icon"

export const PERSONAL_MAIL_DOMAINS: Partial<Record<MailProvider, RegExp>> = {
  gmail: /^(?:gmail|googlemail)\.com$/,
  outlook: /^(?:(?:outlook|hotmail|live)\.[a-z]{2,3}(?:\.[a-z]{2})?|msn\.com)$/,
  yahoo: /^(?:yahoo\.[a-z]{2,3}(?:\.[a-z]{2})?|ymail\.com|rocketmail\.com)$/,
}

export const MAIL_HOST_SUFFIXES: Partial<
  Record<MailProvider, readonly string[]>
> = {
  gmail: [".google.com", ".googlemail.com"],
  outlook: [".outlook.com", ".mx.microsoft"],
  yahoo: [".yahoodns.net"],
}
