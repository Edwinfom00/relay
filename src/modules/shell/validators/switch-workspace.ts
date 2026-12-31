import { z } from "zod"

const WORKSPACE_ID_MAX_LENGTH = 128

export const switchWorkspaceSchema = z.object({
  workspaceId: z.string().min(1).max(WORKSPACE_ID_MAX_LENGTH),
})

export type SwitchWorkspaceValues = z.infer<typeof switchWorkspaceSchema>
