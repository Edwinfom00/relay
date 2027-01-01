export const REPLY_INTENTS = ["question", "request"] as const

export type ReplyIntent = (typeof REPLY_INTENTS)[number]

export const SIGNAL_VERSION = 1

export const REPLY_WINDOW_DAYS = 30

export const SIGNAL_BATCH_SIZE = 200

export const SIGNAL_REVIEW_DELAY_MS = 5_000

export const SIGNAL_REVIEW_INTERVAL_MS = 60 * 60_000

export const ANALYZED_TEXT_MAX_LENGTH = 20_000

export const EXCERPT_MAX_LENGTH = 200

export const QUESTION_WORDS_MIN = 3

export const WRAPPED_LINE_MIN_LENGTH = 60

export const HISTORY_HEADER_LINES = 4
