"use server"

import { refresh } from "next/cache"
import { z } from "zod"
import { errorCode } from "@/lib/error-code"
import { requireVerifiedSession } from "@/lib/session"
import type { ImportState } from "@/lib/sorting-line"
import { getImportState } from "@/modules/onboarding/server"
import type { ShellActionResult } from "@/modules/shell/@types"
import { SHELL_ERROR_MESSAGES } from "@/modules/shell/constants"
import { switchWorkspaceSchema } from "@/modules/shell/validators/switch-workspace"
import {
  activateWorkspace,
  getActiveWorkspace,
} from "@/modules/workspaces/server"

export async function readSyncStateAction(): Promise<ImportState | null> {
  return (await getImportState()) ?? null
}

export async function switchWorkspaceAction(
  input: unknown
): Promise<ShellActionResult> {
  const { user, session } = await requireVerifiedSession()
  const parsed = switchWorkspaceSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      message: SHELL_ERROR_MESSAGES.switchFailed,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    }
  }

  try {
    const workspace = await getActiveWorkspace(
      user.id,
      parsed.data.workspaceId
    )
    if (!workspace) {
      return { ok: false, message: SHELL_ERROR_MESSAGES.switchFailed }
    }
    await activateWorkspace(session.id, user.id, workspace.id)
  } catch (error) {
    console.error("[shell] Workspace was not switched", errorCode(error))
    return { ok: false, message: SHELL_ERROR_MESSAGES.switchFailed }
  }

  refresh()
  return { ok: true, data: undefined }
}
