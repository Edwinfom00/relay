import type { MailSection } from "@/lib/mail-sections"

export const SETUP_ROUTE = "/onboarding"

export const RESUME_SYNC_ROUTE = "/onboarding/synchronization"

export const RECONNECT_ROUTE = "/onboarding/permission"

export const SYNC_POLL_MS = 5_000

export const MAIL_POLL_MS = 30_000

export const SYNC_FAREWELL_MS = 6_000

export const SIDEBAR_COOKIE = "sidebar_state"

export const SIDEBAR_WIDTH = "16.5rem"

export const SIDEBAR_WIDTH_ICON = "3.75rem"

export const VISIBLE_STAMPS_MAX = 4

export const VISIBLE_FOLDERS_MAX = 6

export const DISPLAYED_COUNT_MAX = 999

export const NAV_ROW_STEP_REM = 2.375

export const NAV_ENTRANCE_STEP_MS = 35

export const PRIMARY_SECTIONS = [
  "inbox",
  "starred",
  "drafts",
  "sent",
] as const satisfies readonly MailSection[]

export const MANAGE_SECTIONS = [
  "archive",
  "spam",
  "bin",
] as const satisfies readonly MailSection[]

export const MAIL_FEATURES = ["snoozed", "scheduled"] as const

export const RELAY_FEATURES = [
  "needsReply",
  "assistant",
  "approvals",
  "automations",
  "agents",
  "recruitment",
] as const

export const SUPPORT_FEATURES = ["settings", "support"] as const

export const NAV_FEATURES = [
  "search",
  ...MAIL_FEATURES,
  ...RELAY_FEATURES,
  ...SUPPORT_FEATURES,
] as const

export const SHELL_ERROR_MESSAGES = {
  switchFailed: "errors.switchFailed",
} as const
