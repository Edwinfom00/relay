import "server-only"
import { and, eq, exists, or, sql, type SQLWrapper } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"

type BundledThread = Record<
  "mailboxId" | "providerThreadId" | "senderAddress" | "subject",
  SQLWrapper
>

const REPLY_PREFIXES = "^\\s*((re|fwd?|tr|aw|wg)\\s*:\\s*)+"

const WORDS_WITH_DIGITS = "\\S*\\d\\S*"

const related = alias(mailMessage, "related")

function standsAlone({ mailboxId, providerThreadId }: BundledThread) {
  const isSent = exists(
    db
      .select({ id: mailFolder.id })
      .from(mailMessageFolder)
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(
          eq(mailMessageFolder.messageId, related.id),
          eq(mailFolder.kind, "sent")
        )
      )
  )
  return exists(
    db
      .select({ id: related.id })
      .from(related)
      .where(
        and(
          eq(related.mailboxId, mailboxId),
          eq(related.providerThreadId, providerThreadId),
          or(eq(related.isStarred, true), isSent)
        )
      )
  )
}

export function bundleKey(thread: BundledThread) {
  const reason = sql`trim(regexp_replace(regexp_replace(regexp_replace(lower(${thread.subject}), ${REPLY_PREFIXES}, ''), ${WORDS_WITH_DIGITS}, '', 'g'), '[[:space:][:punct:]]+', ' ', 'g'))`
  return sql<string>`case when ${thread.senderAddress} = '' or ${reason} = '' or ${standsAlone(thread)} then ${thread.providerThreadId} else lower(${thread.senderAddress}) || ' ' || ${reason} end`
}
