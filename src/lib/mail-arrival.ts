import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"

export type MailArrival = {
  id: string
  workspaceId: string
  provider: MailProvider
  address: string
  title: string
  subject: string
  snippet: string
  url: string
}

export const MAIL_ARRIVAL_MESSAGE = "mail-arrival"

export const OPENED_MAIL_PARAM = "mail"

const ARRIVALS_API_ROUTE = "/api/notifications"

export function arrivalUrl(messageId: string) {
  return `${ARRIVALS_API_ROUTE}/${encodeURIComponent(messageId)}`
}

export function openedMailUrl(
  messageId: string,
  route: string = MAIL_SECTION_ROUTES.inbox
) {
  const params = new URLSearchParams({ [OPENED_MAIL_PARAM]: messageId })
  return `${route}?${params}`
}
