import type { MailProvider } from "@/components/shared/mail-provider-icon"
import type { MailCategory } from "@/lib/mail-categories"
import type { MailCheckOutcome } from "@/modules/accounts/constants"
import type {
  BULK_ACTIONS,
  INBOX_CATEGORIES,
  INBOX_ERROR_MESSAGES,
  RULE_MATCHES,
  THREAD_GROUPS,
  THREAD_MARKS,
  THREAD_PERIODS,
} from "@/modules/inbox/constants"

export type InboxCategory = (typeof INBOX_CATEGORIES)[number]

export type ThreadMark = (typeof THREAD_MARKS)[number]

export type ThreadPeriod = (typeof THREAD_PERIODS)[number]

export type RuleMatch = (typeof RULE_MATCHES)[number]

export type ThreadGroupId = (typeof THREAD_GROUPS)[number]

export type BulkAction = (typeof BULK_ACTIONS)[number]

export type InboxMailbox = {
  id: string
  name: string | null
  address: string
  provider: MailProvider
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

export type ThreadItem = {
  id: string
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

export type InboxSearchParams = Promise<
  Record<string, string | string[] | undefined>
>

type InboxErrorMessageKey =
  (typeof INBOX_ERROR_MESSAGES)[keyof typeof INBOX_ERROR_MESSAGES]

export type InboxActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | { ok: false; message: InboxErrorMessageKey }
