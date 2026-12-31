import "server-only"
import { generateId } from "better-auth"
import { and, eq, exists, inArray, sql } from "drizzle-orm"
import { db } from "@/db"
import { mailMessage } from "@/db/mail-schema"
import { replyDraft } from "@/db/reply-draft-schema"

type DraftOwner = {
  userId: string
  mailboxIds: string[]
}

type DraftContent = Pick<
  typeof replyDraft.$inferInsert,
  "mode" | "to" | "cc" | "bcc" | "subject" | "html" | "quotesOriginal"
>

export function hasReplyDraft(userId: string) {
  return exists(
    db
      .select({ id: replyDraft.id })
      .from(replyDraft)
      .where(
        and(
          eq(replyDraft.messageId, mailMessage.id),
          eq(replyDraft.userId, userId)
        )
      )
  )
}

export async function saveReplyDraft(
  { userId, mailboxIds }: DraftOwner,
  messageId: string,
  content: DraftContent
) {
  if (mailboxIds.length === 0) return undefined
  const [answered] = await db
    .select({ workspaceId: mailMessage.workspaceId })
    .from(mailMessage)
    .where(
      and(
        eq(mailMessage.id, messageId),
        inArray(mailMessage.mailboxId, mailboxIds)
      )
    )
  if (!answered) return undefined

  const [saved] = await db
    .insert(replyDraft)
    .values({
      id: generateId(),
      workspaceId: answered.workspaceId,
      userId,
      messageId,
      ...content,
    })
    .onConflictDoUpdate({
      target: [replyDraft.userId, replyDraft.messageId],
      set: { ...content, updatedAt: new Date() },
    })
    .returning({ isNew: sql<boolean>`xmax = 0` })
  return saved
}

export async function discardReplyDraft(userId: string, messageId: string) {
  await db
    .delete(replyDraft)
    .where(
      and(eq(replyDraft.userId, userId), eq(replyDraft.messageId, messageId))
    )
}
