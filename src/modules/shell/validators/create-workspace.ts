import { z } from "zod"
import {
  isWorkspaceAddress,
  WORKSPACE_ADDRESS_MAX_LENGTH,
} from "@/lib/workspace-address"
import { isWorkspaceLogo } from "@/lib/workspace-logo"
import {
  SHELL_VALIDATION_MESSAGES,
  WORKSPACE_NAME_MAX_LENGTH,
} from "@/modules/shell/constants"

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, SHELL_VALIDATION_MESSAGES.workspaceNameRequired)
    .max(
      WORKSPACE_NAME_MAX_LENGTH,
      SHELL_VALIDATION_MESSAGES.workspaceNameTooLong
    ),
  address: z
    .string()
    .max(WORKSPACE_ADDRESS_MAX_LENGTH, SHELL_VALIDATION_MESSAGES.addressInvalid)
    .refine(isWorkspaceAddress, SHELL_VALIDATION_MESSAGES.addressInvalid),
  logo: z
    .string()
    .refine(isWorkspaceLogo, SHELL_VALIDATION_MESSAGES.logoInvalid),
  connectsMailbox: z.boolean(),
})

export type CreateWorkspaceValues = z.infer<typeof createWorkspaceSchema>
