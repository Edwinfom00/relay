export const MAILBOX_ACTIONS = [
  "read",
  "organize",
  "draft",
  "send",
  "manage",
] as const

export type MailboxAction = (typeof MAILBOX_ACTIONS)[number]

export const CONNECTION_ATTEMPTS_MAX = 10

export const CONNECTION_ATTEMPTS_WINDOW_MS = 15 * 60_000
