import type { MailSection } from "@/lib/mail-sections"

export const SETUP_ROUTE = "/onboarding"

export const RESUME_SYNC_ROUTE = "/onboarding/synchronization"

export const RECONNECT_ROUTE = "/onboarding/permission"

export const SYNC_POLL_MS = 5_000

export const MAIL_POLL_MS = 5_000

export const ARRIVAL_CARD_MS = 8_000

export const NOTIFICATION_RENEWAL_MS = 60 * 60_000

export const NOTIFICATION_CHOICE_KEY = "relay-notifications"

export const NOTIFICATION_TOAST_ID = "notifications"

export const NEW_MAIL_KEY = "c"

export const SYNC_FAREWELL_MS = 6_000

export const SIDEBAR_COOKIE = "sidebar_state"

export const SIDEBAR_WIDTH = "16.5rem"

export const SIDEBAR_WIDTH_ICON = "3.75rem"

export const VISIBLE_STAMPS_MAX = 3

export const WORKSPACE_NAME_MAX_LENGTH = 60

export const MAIL_RANGES = ["everything", "recent"] as const

export const VISIBLE_FOLDERS_MAX = 6

export const DISPLAYED_COUNT_MAX = 999

export const NAV_ROW_STEP_REM = 2.375

export const NAV_ENTRANCE_STEP_MS = 35

export const PRIMARY_SECTIONS = [
  "inbox",
  "starred",
  "drafts",
  "sent",
  "snoozed",
  "scheduled",
] as const satisfies readonly MailSection[]

export const MANAGE_SECTIONS = [
  "archive",
  "spam",
  "bin",
] as const satisfies readonly MailSection[]

export const RELAY_SECTIONS = [
  "needs-reply",
] as const satisfies readonly MailSection[]

export const RELAY_FEATURES = [
  "assistant",
  "approvals",
  "automations",
  "agents",
  "recruitment",
] as const

export const SUPPORT_FEATURES = ["settings", "support"] as const

export const NAV_FEATURES = [
  ...RELAY_FEATURES,
  ...SUPPORT_FEATURES,
] as const

export const SHELL_ERROR_MESSAGES = {
  switchFailed: "errors.switchFailed",
  invalidInput: "errors.invalidInput",
  createFailed: "errors.createFailed",
  joinFailed: "errors.joinFailed",
  connectFailed: "errors.connectFailed",
  mailProviderNotReady: "errors.mailProviderNotReady",
  mailServerUnreachable: "errors.mailServerUnreachable",
  tooManyAttempts: "errors.tooManyAttempts",
  notificationsFailed: "errors.notificationsFailed",
} as const

export const SHELL_VALIDATION_MESSAGES = {
  workspaceNameRequired: "validation.workspaceNameRequired",
  workspaceNameTooLong: "validation.workspaceNameTooLong",
  addressInvalid: "validation.addressInvalid",
  addressTaken: "validation.addressTaken",
  logoInvalid: "validation.logoInvalid",
  codeIncomplete: "validation.codeIncomplete",
  codeInvalid: "validation.codeInvalid",
  codeLocked: "validation.codeLocked",
  mailAddressInvalid: "validation.mailAddressInvalid",
  mailProviderRequired: "validation.mailProviderRequired",
  mailboxAlreadyConnected: "validation.mailboxAlreadyConnected",
  mailboxNameTooLong: "validation.mailboxNameTooLong",
  mailServerInvalid: "validation.mailServerInvalid",
  mailServerUnreachable: "validation.mailServerUnreachable",
  mailServerInsecure: "validation.mailServerInsecure",
  mailUsernameInvalid: "validation.mailUsernameInvalid",
  mailPasswordRequired: "validation.mailPasswordRequired",
  mailLoginRejected: "validation.mailLoginRejected",
} as const
