import type { DeliveryRefusalReason } from "../../../server/providers/mailbox-delivery/types"
import type {
  SourceAttachment,
  SourceDetail,
  SourceFolderKind,
  SourceRecipients,
} from "../../../server/providers/mailbox-source/types"

export type MailAttachment = SourceAttachment

export type MailDetail = SourceDetail

export type MailFolderKind = SourceFolderKind

export type MailRecipients = SourceRecipients

export type SyncStep =
  | { status: "finished" }
  | { status: "advanced"; pauseMs: number }
  | { status: "stalled"; pauseMs: number; reason: string }

export type SendRefusalReason =
  | Exclude<DeliveryRefusalReason, "unauthorized">
  | "notAllowed"
  | "unapproved"
  | "accessLost"
