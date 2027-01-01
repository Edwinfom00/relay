import "server-only"
import { generateId } from "better-auth"
import { and, asc, count, eq } from "drizzle-orm"
import { db } from "@/db"
import { relayFolder } from "@/db/relay-folder-schema"
import type { MailboxActor } from "@/modules/accounts/server"
import { RELAY_FOLDERS_MAX } from "@/modules/email/constants"

type FolderContent = Pick<
  typeof relayFolder.$inferInsert,
  "name" | "icon" | "mailboxId" | "rules" | "matchesAnyRule" | "skipsInbox"
>

function isFolderOf({ userId, workspaceId }: MailboxActor) {
  return and(
    eq(relayFolder.userId, userId),
    eq(relayFolder.workspaceId, workspaceId)
  )
}

export async function listRelayFolders(actor: MailboxActor) {
  return db
    .select({
      id: relayFolder.id,
      name: relayFolder.name,
      icon: relayFolder.icon,
      mailboxId: relayFolder.mailboxId,
      rules: relayFolder.rules,
      matchesAnyRule: relayFolder.matchesAnyRule,
      skipsInbox: relayFolder.skipsInbox,
    })
    .from(relayFolder)
    .where(isFolderOf(actor))
    .orderBy(asc(relayFolder.name), asc(relayFolder.id))
}

export type RelayFolder = Awaited<ReturnType<typeof listRelayFolders>>[number]

export async function createRelayFolder(
  actor: MailboxActor,
  content: FolderContent
) {
  const [existing] = await db
    .select({ total: count() })
    .from(relayFolder)
    .where(isFolderOf(actor))
  if (existing.total >= RELAY_FOLDERS_MAX) {
    return { status: "too-many" as const }
  }

  const id = generateId()
  await db.insert(relayFolder).values({ id, ...actor, ...content })
  return { status: "saved" as const, folderId: id }
}

export async function updateRelayFolder(
  actor: MailboxActor,
  folderId: string,
  content: FolderContent
) {
  const updated = await db
    .update(relayFolder)
    .set(content)
    .where(and(eq(relayFolder.id, folderId), isFolderOf(actor)))
    .returning({ id: relayFolder.id })
  return updated.length > 0
    ? { status: "saved" as const, folderId }
    : { status: "missing" as const }
}

export async function deleteRelayFolder(actor: MailboxActor, folderId: string) {
  await db
    .delete(relayFolder)
    .where(and(eq(relayFolder.id, folderId), isFolderOf(actor)))
}
