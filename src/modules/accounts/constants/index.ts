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

export const MAILBOX_STATUSES = ["active", "access-lost"] as const

export type MailboxStatus = (typeof MAILBOX_STATUSES)[number]

export const SYNC_STATUSES = [
  "pending",
  "running",
  "completed",
  "failed",
] as const

export type SyncStatus = (typeof SYNC_STATUSES)[number]

export const SYNC_PHASES = ["prepare", "recent", "changes", "older"] as const

export type SyncPhase = (typeof SYNC_PHASES)[number]

export const FIRST_SYNC_DAYS = 90

export const SYNC_LEASE_MS = 10 * 60_000

export const SYNC_START_GRACE_MS = 2 * 60_000
