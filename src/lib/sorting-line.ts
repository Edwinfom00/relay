import type { MailProvider } from "../components/shared/mail-provider-icon"

export type DrawerEnvelopeKind = "provider" | "relay" | "older"

export const IMPORT_STATUSES = [
  "waiting",
  "starting",
  "copying",
  "ready",
  "finishing",
  "completed",
  "empty",
  "failed",
  "accessLost",
] as const

export type ImportStatus = (typeof IMPORT_STATUSES)[number]

export type LineStatus = ImportStatus | "checking"

export type LineState = {
  status: LineStatus
  provider: MailProvider
  address: string
  name: string
  copiedMessages: number
  totalMessages: number
}

export type ImportState = LineState & {
  status: ImportStatus
  isLocked: boolean
}

export const UNLOCKED_STATUSES: readonly ImportStatus[] = [
  "waiting",
  "failed",
  "accessLost",
]

export const OPENABLE_STATUSES: readonly ImportStatus[] = [
  "ready",
  "finishing",
  "completed",
  "empty",
]

export const LIVE_STATUSES: readonly ImportStatus[] = [
  "starting",
  "copying",
  "ready",
  "finishing",
]

export const FINISHED_STATUSES: readonly ImportStatus[] = ["completed", "empty"]

export const STOPPED_STATUSES: readonly LineStatus[] = [
  "failed",
  "accessLost",
]

export const IMPORT_POLL_MS = 4_000

type SortingLine = {
  isMoving: boolean
  incoming?: DrawerEnvelopeKind
  outgoing?: DrawerEnvelopeKind
}

const RUNNING_LINE: SortingLine = {
  isMoving: true,
  incoming: "provider",
  outgoing: "relay",
}

const QUEUED_LINE: SortingLine = { isMoving: false, incoming: "provider" }

const STOPPED_LINE: SortingLine = { ...RUNNING_LINE, isMoving: false }

export const SORTING_LINES: Record<LineStatus, SortingLine> = {
  checking: RUNNING_LINE,
  waiting: QUEUED_LINE,
  starting: QUEUED_LINE,
  copying: RUNNING_LINE,
  ready: RUNNING_LINE,
  finishing: { isMoving: true, incoming: "older", outgoing: "relay" },
  completed: { isMoving: false, outgoing: "relay" },
  empty: { isMoving: false },
  failed: STOPPED_LINE,
  accessLost: STOPPED_LINE,
}

export const BELT_LETTERS = [
  { key: 0, tilt: -2 },
  { key: 1, tilt: 1.5 },
  { key: 2, tilt: -2 },
  { key: 3, tilt: 1.5 },
  { key: 4, tilt: -2 },
  { key: 5, tilt: 1.5 },
]

export const COUNTER_DIGITS_MIN = 4
