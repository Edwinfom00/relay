export const WORKSPACE_TYPES = ["personal", "organization"] as const

export type WorkspaceType = (typeof WORKSPACE_TYPES)[number]

export const PERSONAL_WORKSPACE_TYPE: WorkspaceType = "personal"

export const ORGANIZATION_WORKSPACE_TYPE: WorkspaceType = "organization"

export const DEFAULT_WORKSPACE_TYPE = ORGANIZATION_WORKSPACE_TYPE

export const WORKSPACE_OWNER_ROLE = "owner"

export const RESERVED_WORKSPACE_ADDRESSES = [
  "admin",
  "api",
  "app",
  "archive",
  "auth",
  "bin",
  "continue",
  "drafts",
  "help",
  "inbox",
  "onboarding",
  "relay",
  "sent",
  "settings",
  "sign-in",
  "sign-up",
  "spam",
  "starred",
  "support",
  "www",
]

export const RESERVED_WORKSPACE_ADDRESS_PREFIXES = ["personal-"]

export const INVITATION_CODE_MAX_ATTEMPTS = 10

export const INVITATION_EXPIRES_IN_HOURS = 48

export const WORKSPACE_ERROR_MESSAGES = {
  personalWorkspaceLocked: "PERSONAL_WORKSPACE_LOCKED",
} as const
