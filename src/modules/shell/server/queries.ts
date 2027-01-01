import "server-only"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { requireVerifiedSession } from "@/lib/session"
import {
  getLastMailChange,
  listReadableMailboxes,
} from "@/modules/accounts/server"
import {
  countFolderThreads,
  countThreads,
  listCustomFolders,
  listRelayFolders,
} from "@/modules/email/server"
import {
  getImportState,
  hasCompletedOnboarding,
} from "@/modules/onboarding/server"
import type { Shell } from "@/modules/shell/@types"
import { SETUP_ROUTE, SIDEBAR_COOKIE } from "@/modules/shell/constants"
import { PERSONAL_WORKSPACE_TYPE } from "@/modules/workspaces/constants"
import { listJoinedWorkspaces } from "@/modules/workspaces/server"
import { SYNCED_PROVIDERS } from "@/server/providers/mailbox-source"
import { getPushPublicKey } from "@/server/providers/web-push"

export async function getSidebarDefaultOpen() {
  const cookieStore = await cookies()
  return cookieStore.get(SIDEBAR_COOKIE)?.value !== "false"
}

export async function getShell(): Promise<Shell> {
  const { user, session } = await requireVerifiedSession()
  const joined = await listJoinedWorkspaces(user.id)
  const active = joined.find(({ id }) => id === session.activeOrganizationId)
  if (!active) redirect(SETUP_ROUTE)

  const actor = { userId: user.id, workspaceId: active.id }
  const [lastMailChange, mailboxes, relayFolders] = await Promise.all([
    getLastMailChange(actor),
    listReadableMailboxes(actor),
    listRelayFolders(actor),
  ])
  if (mailboxes.length === 0 && !(await hasCompletedOnboarding(user.id))) {
    redirect(SETUP_ROUTE)
  }

  const mailboxIds = mailboxes.map(({ id }) => id)
  const [providerFolders, counts, folderCounts, sync] = await Promise.all([
    listCustomFolders(mailboxIds),
    countThreads(mailboxIds, user.id, relayFolders),
    countFolderThreads(mailboxIds, relayFolders),
    getImportState(),
  ])

  const publicKey = getPushPublicKey()
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
    },
    workspaces: joined.map(({ type, ...workspace }) => ({
      ...workspace,
      isPersonal: type === PERSONAL_WORKSPACE_TYPE,
    })),
    activeWorkspaceId: active.id,
    mailboxes,
    folders: [
      ...relayFolders.map(({ id, name, icon, mailboxId }) => ({
        id,
        name,
        icon,
        mailboxId,
        count: folderCounts.get(id),
      })),
      ...providerFolders,
    ],
    mailboxCounts: Object.fromEntries(counts),
    sync: sync ?? null,
    lastMailChange,
    copiedProviders: SYNCED_PROVIDERS,
    notificationAccess: publicKey ? { userId: user.id, publicKey } : undefined,
  }
}
