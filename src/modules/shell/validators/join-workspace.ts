import { z } from "zod"
import { INVITATION_CODE_LENGTH } from "@/lib/invitation-code"
import { SHELL_VALIDATION_MESSAGES } from "@/modules/shell/constants"

const INVITATION_CODE_PATTERN = new RegExp(`^\\d{${INVITATION_CODE_LENGTH}}$`)

export const joinWorkspaceSchema = z.object({
  invitationCode: z
    .string()
    .regex(INVITATION_CODE_PATTERN, SHELL_VALIDATION_MESSAGES.codeIncomplete),
})

export type JoinWorkspaceValues = z.infer<typeof joinWorkspaceSchema>
