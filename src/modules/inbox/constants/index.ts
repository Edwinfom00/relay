import { MAIL_CATEGORIES } from "@/lib/mail-categories"
import type { SendRefusalReason } from "@/modules/email/@types"
import type { ThreadMark, ThreadPeriod } from "@/modules/inbox/@types"

export const INBOX_THREADS_MAX = 50

export const DEFAULT_TIME_ZONE = "UTC"

export const SEARCH_MAX_LENGTH = 100

export const SEARCH_DELAY_MS = 150

export const THREADS_API_ROUTE = "/api/threads"

export const SENDER_LOGO_API_ROUTE = "/api/sender-logos"

export const SENDER_LOGO_FILES_ROUTE = "/sender-logos"

export const ROW_ENTRANCE_STEP_MS = 25

export const ROW_ENTRANCE_ROWS_MAX = 14

export const RECENT_DAYS = 7

export const INBOX_CATEGORIES = ["all", ...MAIL_CATEGORIES] as const

export const THREAD_MARKS = [
  "unread",
  "read",
  "starred",
  "important",
  "attachments",
  "toMe",
  "replied",
  "unanswered",
] as const

export const OPPOSITE_MARKS: Partial<Record<ThreadMark, ThreadMark>> = {
  unread: "read",
  read: "unread",
  replied: "unanswered",
  unanswered: "replied",
}

export const THREAD_PERIODS = [
  "any",
  "today",
  "week",
  "month",
  "quarter",
  "custom",
] as const

export const PERIOD_DAYS: Record<
  Exclude<ThreadPeriod, "any" | "custom">,
  number
> = {
  today: 0,
  week: 7,
  month: 30,
  quarter: 90,
}

export const DAY_FORMAT = "yyyy-MM-dd"

export const RULES_MAX = 6

export const RULE_VALUE_MAX_LENGTH = 100

export const RULE_MATCHES = ["all", "any"] as const

export const THREAD_GROUPS = [
  "unsent",
  "starred",
  "today",
  "yesterday",
  "week",
  "earlier",
  "tomorrow",
  "next",
  "later",
] as const

export const BULK_ACTIONS = ["read", "archive", "delete"] as const

export const SYNC_STEP_MIN_MS = 900

export const INBOX_ERROR_MESSAGES = {
  ruleTooLong: "errors.ruleTooLong",
  datesMissing: "errors.datesMissing",
  syncFailed: "errors.syncFailed",
  draftNotSaved: "errors.draftNotSaved",
  draftNotOpened: "errors.draftNotOpened",
  favoriteNotSaved: "errors.favoriteNotSaved",
  draftNotDiscarded: "errors.draftNotDiscarded",
  recipientMissing: "errors.recipientMissing",
  recipientInvalid: "errors.recipientInvalid",
  recipientsTooMany: "errors.recipientsTooMany",
  replyEmpty: "errors.replyEmpty",
  replyTooLong: "errors.replyTooLong",
  subjectTooLong: "errors.subjectTooLong",
  sendFailed: "errors.sendFailed",
  sendNotAllowed: "errors.sendNotAllowed",
  sendUnapproved: "errors.sendUnapproved",
  sendAccessLost: "errors.sendAccessLost",
  sendThrottled: "errors.sendThrottled",
  sendRejected: "errors.sendRejected",
  sendTooLarge: "errors.sendTooLarge",
  sendUnavailable: "errors.sendUnavailable",
  sendUncertain: "errors.sendUncertain",
  originalMissing: "errors.originalMissing",
  markReadFailed: "errors.markReadFailed",
  reconnectFailed: "errors.reconnectFailed",
  folderNameRequired: "errors.folderNameRequired",
  folderNameTooLong: "errors.folderNameTooLong",
  folderRulesMissing: "errors.folderRulesMissing",
  folderNotSaved: "errors.folderNotSaved",
  foldersTooMany: "errors.foldersTooMany",
  folderNotDeleted: "errors.folderNotDeleted",
  momentPast: "errors.momentPast",
  momentTooFar: "errors.momentTooFar",
  snoozeFailed: "errors.snoozeFailed",
  snoozeOutsideInbox: "errors.snoozeOutsideInbox",
  wakeFailed: "errors.wakeFailed",
  replyNeedFailed: "errors.replyNeedFailed",
  scheduleFailed: "errors.scheduleFailed",
  scheduleUncertain: "errors.scheduleUncertain",
  scheduledTooMany: "errors.scheduledTooMany",
  scheduledMissing: "errors.scheduledMissing",
  scheduledNotChanged: "errors.scheduledNotChanged",
  scheduledDraftExists: "errors.scheduledDraftExists",
} as const

export const SEND_REFUSALS = {
  notAllowed: INBOX_ERROR_MESSAGES.sendNotAllowed,
  unapproved: INBOX_ERROR_MESSAGES.sendUnapproved,
  accessLost: INBOX_ERROR_MESSAGES.sendAccessLost,
  throttled: INBOX_ERROR_MESSAGES.sendThrottled,
  rejected: INBOX_ERROR_MESSAGES.sendRejected,
  tooLarge: INBOX_ERROR_MESSAGES.sendTooLarge,
  unavailable: INBOX_ERROR_MESSAGES.sendUnavailable,
  uncertain: INBOX_ERROR_MESSAGES.sendUncertain,
} as const satisfies Record<SendRefusalReason, string>
