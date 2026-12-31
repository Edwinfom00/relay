import "server-only"
import { cache } from "react"
import { requireVerifiedSession } from "@/lib/session"
import { getFirstSync } from "@/modules/accounts/server"
import type { ImportState, ImportStatus } from "@/modules/onboarding/@types"
import { UNLOCKED_STATUSES } from "@/modules/onboarding/constants/sorting-line"
import { getActiveWorkspace } from "@/modules/workspaces/server"
import { getMailChoice } from "./progress"

type FirstSync = NonNullable<Awaited<ReturnType<typeof getFirstSync>>>

function readStatus(sync: FirstSync): ImportStatus {
  if (sync.mailboxStatus === "access-lost") return "accessLost"
  if (sync.status === "failed") return "failed"
  if (!sync.isSupported) return "waiting"
  if (sync.status === "completed") {
    return sync.copiedMessages === 0 && !sync.importsOlderMail
      ? "empty"
      : "completed"
  }
  if (sync.phase === "prepare") return "starting"
  if (sync.phase === "recent") return sync.readyAt ? "ready" : "copying"
  return "finishing"
}

export const getImportState = cache(
  async (): Promise<ImportState | undefined> => {
    const { user, session } = await requireVerifiedSession()
    const [workspace, choice] = await Promise.all([
      getActiveWorkspace(user.id, session.activeOrganizationId),
      getMailChoice(user.id),
    ])
    if (!workspace || !choice?.mailboxId) return undefined

    const sync = await getFirstSync(
      { userId: user.id, workspaceId: workspace.id },
      choice.mailboxId
    )
    if (!sync) return undefined

    const status = readStatus(sync)
    return {
      status,
      provider: sync.provider,
      address: sync.address,
      name: sync.name ?? sync.address,
      copiedMessages: sync.copiedMessages,
      totalMessages: sync.totalMessages ?? 0,
      isLocked: !UNLOCKED_STATUSES.includes(status),
    }
  }
)
