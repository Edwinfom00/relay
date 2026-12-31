import "server-only"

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

export function formatSender(sender: MailSender, domain: string) {
  return `${SENDER_NAMES[sender]} <${sender}@${domain}>`
}
