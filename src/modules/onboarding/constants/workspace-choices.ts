export const WORKSPACE_CHOICES = ["personal", "create", "join"] as const

export type WorkspaceChoice = (typeof WORKSPACE_CHOICES)[number]
