import type { MailProvider } from "@/components/shared/mail-provider-icon"
import type { MailCategory } from "@/lib/mail-categories"
import type {
  BULK_ACTIONS,
  INBOX_CATEGORIES,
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

export type ThreadItem = {
  id: string
  person: string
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
}

export type ThreadGroup = {
  id: ThreadGroupId
  threads: ThreadItem[]
}

export type InboxSearchParams = Promise<
  Record<string, string | string[] | undefined>
>
