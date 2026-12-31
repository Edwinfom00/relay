import "server-only"
import { sql } from "drizzle-orm"
import { db } from "@/db"
import { mailboxConnectionAttempt } from "@/db/mailbox-schema"
import {
  CONNECTION_ATTEMPTS_MAX,
  CONNECTION_ATTEMPTS_WINDOW_MS,
} from "@/modules/accounts/constants"

export async function takeConnectionAttempt(userId: string) {
  const now = new Date()
  const windowStart = new Date(now.getTime() - CONNECTION_ATTEMPTS_WINDOW_MS)
  const isExpired = sql`${mailboxConnectionAttempt.windowStartedAt} < ${windowStart.toISOString()}::timestamp`

  const [current] = await db
    .insert(mailboxConnectionAttempt)
    .values({ userId, attempts: 1, windowStartedAt: now })
    .onConflictDoUpdate({
      target: mailboxConnectionAttempt.userId,
      set: {
        attempts: sql`case when ${isExpired} then 1 else ${mailboxConnectionAttempt.attempts} + 1 end`,
        windowStartedAt: sql`case when ${isExpired} then ${now.toISOString()}::timestamp else ${mailboxConnectionAttempt.windowStartedAt} end`,
      },
    })
    .returning({ attempts: mailboxConnectionAttempt.attempts })
  return current.attempts <= CONNECTION_ATTEMPTS_MAX
}
