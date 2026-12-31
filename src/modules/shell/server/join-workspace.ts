import "server-only"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import type { ShellActionResult } from "@/modules/shell/@types"
import {
  SHELL_ERROR_MESSAGES,
  SHELL_VALIDATION_MESSAGES,
} from "@/modules/shell/constants"
import { checkInvitationCode } from "@/modules/workspaces/server"

export async function joinWithCode(
  email: string,
  code: string
): Promise<ShellActionResult<string>> {
  const result = await checkInvitationCode(email, code)
  if (result.status !== "matched") {
    return {
      ok: false,
      message: SHELL_ERROR_MESSAGES.invalidInput,
      fieldErrors: {
        invitationCode: [
          result.status === "locked"
            ? SHELL_VALIDATION_MESSAGES.codeLocked
            : SHELL_VALIDATION_MESSAGES.codeInvalid,
        ],
      },
    }
  }

  await auth.api.acceptInvitation({
    body: { invitationId: result.invitationId },
    headers: await headers(),
  })
  return { ok: true, data: result.workspaceId }
}
