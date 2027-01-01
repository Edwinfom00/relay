export const CONVERSATIONS_API_ROUTE = "/api/conversations"

export const MESSAGES_API_ROUTE = "/api/messages"

export const CONVERSATION_IDS_MAX = 20

export const OPEN_MAILS_MAX = 5

export const LISTED_PEOPLE_MAX = 4

export const PREVIEWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/avif",
]

export const REMOTE_IMAGE_ATTRIBUTE = "data-remote-src"

export const TRUSTED_SENDERS_KEY = "relay:image-senders"

export const THREAD_ACTIONS = [
  "pin",
  "star",
  "archive",
  "delete",
  "markUnread",
  "reportSpam",
  "react",
  "sort",
] as const

export const REPLY_MODES = ["reply", "replyAll", "forward"] as const

export const REPLY_RECIPIENTS_MAX = 50

export const REPLY_SUBJECT_MAX_LENGTH = 250

export const REPLY_BODY_MAX_LENGTH = 100_000

export const REPLY_SIZE_MAX_BYTES = 20 * 1_000_000

export const QUOTE_INTRO_MAX_LENGTH = 1_000

export const FORWARDED_FILES_MAX = 100

export const READ_MAILS_MAX = 100

export const DRAFT_SAVE_DELAY_MS = 800

export const REACTIONS = ["👍", "❤️", "🎉", "😂", "😮", "🙏"] as const

export const READING_KEYS = {
  next: "j",
  previous: "k",
  reply: "r",
  replyAll: "a",
  forward: "f",
  react: "e",
  snooze: "s",
  settle: "d",
  toggleAll: "o",
  close: "escape",
} as const

export const SHORTCUT_NAMES = [
  "next",
  "previous",
  "reply",
  "replyAll",
  "forward",
  "react",
  "snooze",
  "settle",
  "toggleAll",
  "close",
] as const

export const COMPOSER_KEYS = {
  format: "t",
  emoji: "j",
  attach: "a",
  preview: "p",
  schedule: "l",
} as const
