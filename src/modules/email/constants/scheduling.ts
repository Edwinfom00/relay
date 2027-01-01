import type { SendRefusalReason } from "../@types"

export const SCHEDULE_STATUSES = ["waiting", "sending", "failed"] as const

export type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number]

export type ScheduleFailure = SendRefusalReason

export const PASSING_FAILURES: ScheduleFailure[] = ["throttled", "unavailable"]

export const SCHEDULED_MAILS_MAX = 100

export const DUE_MAILS_BATCH_SIZE = 5

export const DUE_MAIL_INTERVAL_MS = 10_000

export const DELIVERY_ATTEMPTS_MAX = 5

export const DELIVERY_RETRY_MS = 5 * 60_000

export const DELIVERY_LEASE_MS = 15 * 60_000

export const WAKE_NOTICE_MAX_DELAY_MS = 24 * 60 * 60_000
