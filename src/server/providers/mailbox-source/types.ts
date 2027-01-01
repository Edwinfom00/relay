import { CodedError } from "@/lib/error-code"

export type SourceFolderKind =
  | "inbox"
  | "sent"
  | "drafts"
  | "important"
  | "category"
  | "custom"

export type SourceFolder = {
  id: string
  kind: SourceFolderKind
  name: string
}

export type SourceContact = {
  name: string
  address: string
}

export type SourceRecipients = {
  to: SourceContact[]
  cc: SourceContact[]
}

export type SourceAttachment = {
  partId: string
  name: string
  mimeType: string
  size: number
  isInline: boolean
}

export type SourcePart = {
  partId: string
  name: string
  mimeType: string
  size: number
  contentId: string | null
}

export type SourceContent = {
  html: string | null
  text: string
  parts: SourcePart[]
}

export type SourceFile = {
  name: string
  mimeType: string
  data: Uint8Array<ArrayBuffer>
}

export type SourceDetail = "full" | "details"

export type SourceMessage = {
  id: string
  threadId: string
  internetMessageId: string | null
  subject: string
  snippet: string
  sender: SourceContact
  recipients: SourceRecipients
  textBody: string | null
  attachments: SourceAttachment[] | null
  folderIds: string[]
  isUnread: boolean
  isStarred: boolean
  isDiscarded: boolean
  isBulk: boolean | null
  receivedAt: Date
}

export type SourceRange = { after: Date } | { before: Date }

type ListRequest = {
  range: SourceRange
  pageToken: string | null
  limit: number
}

export type MailboxSource = {
  readCursor: (accessToken: string) => Promise<string>
  listFolders: (accessToken: string) => Promise<SourceFolder[]>
  countMessages: (accessToken: string, range: SourceRange) => Promise<number>
  listMessages: (
    accessToken: string,
    request: ListRequest
  ) => Promise<{ ids: string[]; nextPageToken: string | null }>
  readMessages: (
    accessToken: string,
    ids: string[],
    detail: SourceDetail
  ) => Promise<SourceMessage[]>
  readContent: (
    accessToken: string,
    messageId: string
  ) => Promise<SourceContent | undefined>
  readFile: (
    accessToken: string,
    messageId: string,
    partId: string
  ) => Promise<SourceFile | undefined>
  markRead: (accessToken: string, messageIds: string[]) => Promise<void>
  webUrl: (address: string, threadId: string) => string
  listChanges: (
    accessToken: string,
    cursor: string
  ) => Promise<{ changedIds: string[]; cursor: string; hasMore: boolean }>
}

export type SourceRefusalReason =
  | "unauthorized"
  | "throttled"
  | "unavailable"
  | "cursor-expired"
  | "page-expired"

export class SourceRefusal extends CodedError {
  readonly reason: SourceRefusalReason

  constructor(reason: SourceRefusalReason) {
    super(`mail_source_${reason}`)
    this.name = "SourceRefusal"
    this.reason = reason
  }
}
