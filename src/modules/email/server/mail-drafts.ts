import "server-only"
import { and, count, desc, eq, inArray, sql } from "drizzle-orm"
import { convert } from "html-to-text"
import { db } from "@/db"
import { mailDraft } from "@/db/mail-draft-schema"
import { findPermittedMailbox } from "@/modules/accounts/server"
import {
  DRAFT_SNIPPET_MAX_LENGTH,
  LISTED_DRAFTS_MAX,
} from "@/modules/email/constants"

type DraftContent = Pick<
  typeof mailDraft.$inferInsert,
  "mailboxId" | "to" | "cc" | "bcc" | "subject" | "html"
>

export function snippetOf(html: string) {
  return convert(html, {
    wordwrap: false,
    selectors: [
      { selector: "img", format: "skip" },
      { selector: "a", options: { ignoreHref: true } },
    ],
  })
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, DRAFT_SNIPPET_MAX_LENGTH)
}

function isDraftOf(userId: string, mailboxIds: string[]) {
  return and(
    eq(mailDraft.userId, userId),
    inArray(mailDraft.mailboxId, mailboxIds)
  )
}

export async function saveMailDraft(
  userId: string,
  draftId: string,
  draft: DraftContent
) {
  const mailbox = await findPermittedMailbox(userId, draft.mailboxId, "send")
  if (!mailbox) return undefined

  const content = {
    ...draft,
    workspaceId: mailbox.workspaceId,
    snippet: snippetOf(draft.html),
  }
  const [saved] = await db
    .insert(mailDraft)
    .values({ id: draftId, userId, ...content })
    .onConflictDoUpdate({
      target: mailDraft.id,
      set: { ...content, updatedAt: new Date() },
      setWhere: eq(mailDraft.userId, userId),
    })
    .returning({ isNew: sql<boolean>`xmax = 0` })
  return saved
}

export async function listMailDrafts(userId: string, mailboxIds: string[]) {
  if (mailboxIds.length === 0) return []
  return db
    .select({
      id: mailDraft.id,
      mailboxId: mailDraft.mailboxId,
      to: mailDraft.to,
      subject: mailDraft.subject,
      snippet: mailDraft.snippet,
      updatedAt: mailDraft.updatedAt,
    })
    .from(mailDraft)
    .where(isDraftOf(userId, mailboxIds))
    .orderBy(desc(mailDraft.updatedAt))
    .limit(LISTED_DRAFTS_MAX)
}

export async function countMailDrafts(userId: string, mailboxIds: string[]) {
  return db
    .select({ mailboxId: mailDraft.mailboxId, total: count() })
    .from(mailDraft)
    .where(isDraftOf(userId, mailboxIds))
    .groupBy(mailDraft.mailboxId)
}

export async function getMailDraft(
  userId: string,
  mailboxIds: string[],
  draftId: string
) {
  if (mailboxIds.length === 0) return undefined
  const [draft] = await db
    .select({
      mailboxId: mailDraft.mailboxId,
      to: mailDraft.to,
      cc: mailDraft.cc,
      bcc: mailDraft.bcc,
      subject: mailDraft.subject,
      html: mailDraft.html,
    })
    .from(mailDraft)
    .where(and(eq(mailDraft.id, draftId), isDraftOf(userId, mailboxIds)))
  return draft
}

export async function discardMailDraft(userId: string, draftId: string) {
  await db
    .delete(mailDraft)
    .where(and(eq(mailDraft.id, draftId), eq(mailDraft.userId, userId)))
}
