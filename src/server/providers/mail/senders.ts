import "server-only"
import { mailDomain } from "@/lib/mail-domain"

export enum MailSender {
  Security = "securityRelay",
  Welcome = "welcome",
  Invitations = "invitations",
}

const SENDER_NAMES: Record<MailSender, string> = {
  [MailSender.Security]: "Relay Security",
  [MailSender.Welcome]: "Relay",
  [MailSender.Invitations]: "Relay Invitations",
}

const RETIRED_SENDERS = ["relay"]

const RELAY_SENDERS = [...Object.values(MailSender), ...RETIRED_SENDERS].map(
  (sender) => sender.toLowerCase()
)

export function isSharedAddress(address: string) {
  const domain = mailDomain(address)
  return !!domain && domain === process.env.EMAIL_DOMAIN?.toLowerCase()
}

export function isRelayAddress(address: string) {
  const [sender] = address.trim().toLowerCase().split("@")
  return isSharedAddress(address) && RELAY_SENDERS.includes(sender)
}

export function formatSender(sender: MailSender, domain: string) {
  return `${SENDER_NAMES[sender]} <${sender}@${domain}>`
}
