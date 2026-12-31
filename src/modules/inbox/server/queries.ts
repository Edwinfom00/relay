import "server-only"
import { notFound } from "next/navigation"
import type { MailSection } from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import { listReadableMailboxes } from "@/modules/accounts/server"
import {
  listCustomFolders,
  listThreads,
  type ThreadScope,
} from "@/modules/email/server"
import { INBOX_THREADS_MAX } from "@/modules/inbox/constants"
import { getPreferences } from "@/modules/preferences/server"
import { getActiveWorkspace } from "@/modules/workspaces/server"

async function getReader() {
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
  return { userId: user.id, mailboxes }
}

type Reader = Awaited<ReturnType<typeof getReader>>

async function readThreads(
  { userId, mailboxes }: Reader,
  scope: ThreadScope
) {
  const [threads, preferences] = await Promise.all([
    listThreads(
      mailboxes.map(({ id }) => id),
      scope,
      INBOX_THREADS_MAX
    ),
    getPreferences(userId),
  ])
  return {
    addresses: mailboxes.map(({ address }) => address),
    threads,
    timeZone: preferences?.timeZone,
  }
}

export async function getInbox(section: MailSection) {
  return readThreads(await getReader(), { section })
}

export async function getMailboxInbox(mailboxId: string) {
  const reader = await getReader()
  const mailbox = reader.mailboxes.find(({ id }) => id === mailboxId)
  if (!mailbox) notFound()

  const inbox = await readThreads(
    { ...reader, mailboxes: [mailbox] },
    { section: "inbox" }
  )
  return { ...inbox, name: mailbox.name || mailbox.address }
}

export async function getFolder(folderId: string) {
  const reader = await getReader()
  const folders = await listCustomFolders(reader.mailboxes.map(({ id }) => id))
  const folder = folders.find(({ id }) => id === folderId)
  if (!folder) notFound()

  return { ...(await readThreads(reader, { folderId })), name: folder.name }
}

export type ThreadPage = Awaited<ReturnType<typeof getInbox>>

export type InboxThread = ThreadPage["threads"][number]
