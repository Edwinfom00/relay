export const WORKSPACE_TYPES = ["personal", "organization"] as const

export type WorkspaceType = (typeof WORKSPACE_TYPES)[number]

export const PERSONAL_WORKSPACE_TYPE: WorkspaceType = "personal"

export const DEFAULT_WORKSPACE_TYPE: WorkspaceType = "organization"

export const WORKSPACE_OWNER_ROLE = "owner"

export const WORKSPACE_ERROR_MESSAGES = {
  personalWorkspaceLocked: "PERSONAL_WORKSPACE_LOCKED",
} as const
