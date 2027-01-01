import { CodedError } from "@/lib/error-code"

export type DeliveryAccess =
  | { kind: "token"; accessToken: string }
  | { kind: "password"; host: string; username: string; password: string }

export type OutgoingAttachment = {
  name: string
  mimeType: string
  data: Uint8Array
  contentId?: string
}

export type OutgoingMail = {
  from: { name: string; address: string }
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  html: string
  attachments: OutgoingAttachment[]
  answered?: { threadId: string; references: string[] }
}

export type MailboxDelivery = (
  access: DeliveryAccess,
  mail: OutgoingMail
) => Promise<void>

export type DeliveryRefusalReason =
  | "unauthorized"
  | "throttled"
  | "rejected"
  | "tooLarge"
  | "unavailable"
  | "uncertain"

export class DeliveryRefusal extends CodedError {
  readonly reason: DeliveryRefusalReason

  constructor(reason: DeliveryRefusalReason) {
    super(`mail_delivery_${reason}`)
    this.name = "DeliveryRefusal"
    this.reason = reason
  }
}
