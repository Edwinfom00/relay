import "server-only"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { deliverWithGmail } from "./gmail"
import { deliverWithOutlook } from "./outlook"
import { deliverWithSmtp } from "./smtp"
import type { DeliveryAccess, MailboxDelivery, OutgoingMail } from "./types"

export { DeliveryRefusal } from "./types"
export type {
  DeliveryAccess,
  DeliveryRefusalReason,
  OutgoingAttachment,
  OutgoingMail,
} from "./types"

const DELIVERIES: Record<MailProvider, MailboxDelivery> = {
  gmail: deliverWithGmail,
  outlook: deliverWithOutlook,
  yahoo: deliverWithSmtp,
  imap: deliverWithSmtp,
}

export function deliverMail(
  provider: MailProvider,
  access: DeliveryAccess,
  mail: OutgoingMail
) {
  return DELIVERIES[provider](access, mail)
}
