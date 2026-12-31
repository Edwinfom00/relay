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

export const DRAFT_SAVE_DELAY_MS = 800

export const REACTIONS = ["👍", "❤️", "🎉", "😂", "😮", "🙏"] as const
