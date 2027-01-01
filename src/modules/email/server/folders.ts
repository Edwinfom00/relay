import "server-only"
import { and, asc, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import { mailFolder } from "@/db/mail-schema"

export async function listCustomFolders(mailboxIds: string[]) {
  if (mailboxIds.length === 0) return []
  return db
    .select({
      id: mailFolder.id,
      name: mailFolder.name,
      mailboxId: mailFolder.mailboxId,
    })
    .from(mailFolder)
    .where(
      and(
        inArray(mailFolder.mailboxId, mailboxIds),
        eq(mailFolder.kind, "custom")
      )
    )
    .orderBy(asc(mailFolder.name), asc(mailFolder.id))
}
