import type { MailProvider } from "@/components/shared/mail-provider-icon"
import type { MailCategory } from "@/lib/mail-categories"
import type { FolderIcon } from "@/lib/mail-folders"
import type { MailCheckOutcome } from "@/modules/accounts/constants"
import type { ReplyIntent } from "@/modules/email/constants/reply-needs"
import type { ScheduleStatus } from "@/modules/email/constants/scheduling"
import type {
  BULK_ACTIONS,
  INBOX_CATEGORIES,
  INBOX_ERROR_MESSAGES,
  RULE_MATCHES,
  THREAD_GROUPS,
  THREAD_MARKS,
  THREAD_PERIODS,
} from "@/modules/inbox/constants"
import type {
  REPLY_MODES,
  THREAD_ACTIONS,
} from "@/modules/inbox/constants/reading"

export type InboxCategory = (typeof INBOX_CATEGORIES)[number]

export type ThreadMark = (typeof THREAD_MARKS)[number]

export type ThreadPeriod = (typeof THREAD_PERIODS)[number]

export type RuleMatch = (typeof RULE_MATCHES)[number]

export type ThreadGroupId = (typeof THREAD_GROUPS)[number]

export type BulkAction = (typeof BULK_ACTIONS)[number]

export type ThreadAction = (typeof THREAD_ACTIONS)[number]

export type ReplyMode = (typeof REPLY_MODES)[number]

export type InboxMailbox = {
  id: string
  name: string | null
  address: string
  provider: MailProvider
}

export type MailFolderLink = {
  id: string
  name: string
  icon?: FolderIcon
}

export type MailCheck = {
  outcome: MailCheckOutcome
  newMessages: number
}

export type MailboxCheck = {
  mailbox: InboxMailbox
  status: "queued" | "checking" | "failed" | MailCheckOutcome
  newMessages: number
}

export type BundledMail = {
  id: string
  subject: string
  snippet: string
  receivedAt: string
  receivedLabel: string
  isUnread: boolean
}

export type SenderLogo = { kind: "relay" } | { kind: "image"; src: string }

export type ThreadSnooze = {
  label: string
  isWaiting: boolean
}

export type ThreadReply = {
  kind: ReplyIntent | "marked"
  excerpt?: string
}

export type ThreadItem = {
  id: string
  mailboxId: string
  person: string
  logo?: SenderLogo
  title: string
  subject: string
  snippet: string
  messageCount: number
  receivedAt: string
  receivedLabel: string
  isUnread: boolean
  isStarred: boolean
  hasAttachments: boolean
  isInInbox: boolean
  snooze?: ThreadSnooze
  reply?: ThreadReply
  problem?: string
  categories: MailCategory[]
  bundled: BundledMail[]
}

export type ThreadGroup = {
  id: ThreadGroupId
  threads: ThreadItem[]
}

export type ThreadResults = {
  groups: ThreadGroup[]
  hasMore: boolean
}

export type MailContact = {
  name: string
  address: string
  isOwn: boolean
  logo?: SenderLogo
}

export type KnownContact = Omit<MailContact, "isOwn"> & {
  isFavorite: boolean
}

export type ContactResults = {
  contacts: KnownContact[]
  hasMore: boolean
}

export type MailDraft = {
  mailboxId: string
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  html: string
}

export type MailFile = {
  mailId: string
  partId: string
  name: string
  mimeType: string
  size: number
}

export type ReplyDraft = {
  mode: ReplyMode
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  html: string
  quotesOriginal: boolean
}

export type ConversationMail = {
  id: string
  subject: string
  snippet: string
  sender: MailContact
  to: MailContact[]
  cc: MailContact[]
  receivedAt: string
  receivedLabel: string
  receivedTitle: string
  isUnread: boolean
  isStarred: boolean
  isDraft: boolean
  draft: ReplyDraft | null
  files: MailFile[]
}

export type WorkspaceStamp = {
  id: string
  name: string
  logo: string | null
}

export type PostmarkDate = {
  day: string
  month: string
  year: string
}

export type ScheduledItem = Pick<
  ThreadItem,
  "id" | "mailboxId" | "person" | "logo" | "title" | "subject" | "snippet"
> & {
  to: string[]
  cc: string[]
  bcc: string[]
  files: { name: string; size: number }[]
  sendsAt: string
  sendsLabel: string
  sendsTitle: string
  zoneCity: string
  postmark: PostmarkDate
  status: ScheduleStatus
  isRetrying: boolean
  isAnswer: boolean
  failure: InboxErrorMessageKey | null
  savedAt: string
}

export type ScheduledGroup = {
  id: ThreadGroupId
  mails: ScheduledItem[]
}

export type ScheduledLetter = {
  html: string
  isDesigned: boolean
}

export type ReturnedDraft =
  | { kind: "mail"; draft: MailDraft }
  | { kind: "reply"; answeredId: string }

export type Conversation = {
  workspace?: WorkspaceStamp
  periodLabel: string
  spansDays: boolean
  postmark?: PostmarkDate
  address: string
  webUrl: string | null
  people: MailContact[]
  mails: ConversationMail[]
}

export type MailContent = {
  html: string | null
  text: string
  files: MailFile[]
  hasRemoteImages: boolean
  hasHistory: boolean
  isDesigned: boolean
  isOriginal: boolean
}

export type InboxSearchParams = Promise<
  Record<string, string | string[] | undefined>
>

export type InboxErrorMessageKey =
  (typeof INBOX_ERROR_MESSAGES)[keyof typeof INBOX_ERROR_MESSAGES]

export type InboxActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | { ok: false; message: InboxErrorMessageKey }
