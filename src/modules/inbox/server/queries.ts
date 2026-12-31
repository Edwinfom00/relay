import "server-only"
import { redirect } from "next/navigation"
import { requireVerifiedSession } from "@/lib/session"
import { listReadableMailboxes } from "@/modules/accounts/server"
import { listInboxThreads } from "@/modules/email/server"
import { INBOX_THREADS_MAX, SETUP_ROUTE } from "@/modules/inbox/constants"
import { getPreferences } from "@/modules/preferences/server"
import { getActiveWorkspace } from "@/modules/workspaces/server"

export async function getInbox() {
  const { user, session } = await requireVerifiedSession()
  const workspace = await getActiveWorkspace(
    user.id,
    session.activeOrganizationId
  )
  const mailboxes = workspace
    ? await listReadableMailboxes({
        userId: user.id,
        workspaceId: workspace.id,
      })
    : []
  if (mailboxes.length === 0) redirect(SETUP_ROUTE)

  const [threads, preferences] = await Promise.all([
    listInboxThreads(
      mailboxes.map(({ id }) => id),
      INBOX_THREADS_MAX
    ),
    getPreferences(user.id),
  ])
  return { mailboxes, threads, timeZone: preferences?.timeZone }
}

export type InboxThread = Awaited<
  ReturnType<typeof getInbox>
>["threads"][number]
