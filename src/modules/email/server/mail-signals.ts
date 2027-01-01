import "server-only"
import { subDays } from "date-fns"
import { and, eq, gte, isNotNull, isNull, lt, or, sql } from "drizzle-orm"
import { db, type DatabaseTransaction } from "@/db"
import { mailMessage } from "@/db/mail-schema"
import { mailSignal } from "@/db/mail-signal-schema"
import {
  REPLY_WINDOW_DAYS,
  SIGNAL_BATCH_SIZE,
  SIGNAL_VERSION,
} from "@/modules/email/constants/reply-needs"
import { readReplySignal } from "./reply-intent"

type ReviewedMail = {
  id: string
  senderAddress: string
  textBody: string | null
  receivedAt: Date
  isBulk: boolean | null
}

export async function saveSignals(
  database: typeof db | DatabaseTransaction,
  mails: ReviewedMail[]
) {
  const windowStart = subDays(new Date(), REPLY_WINDOW_DAYS)
  const signals = mails.flatMap(
    ({ id, senderAddress, textBody, receivedAt, isBulk }) => {
      if (textBody === null || receivedAt < windowStart) return []
      const signal = readReplySignal({
        senderAddress,
        text: textBody,
        isBulk: isBulk ?? false,
      })
      return {
        messageId: id,
        version: SIGNAL_VERSION,
        intent: signal?.intent ?? null,
        excerpt: signal?.excerpt ?? null,
        isBulk,
      }
    }
  )
  if (signals.length === 0) return

  await database
    .insert(mailSignal)
    .values(signals)
    .onConflictDoUpdate({
      target: mailSignal.messageId,
      set: {
        version: sql`excluded.version`,
        intent: sql`excluded.intent`,
        excerpt: sql`excluded.excerpt`,
        isBulk: sql`coalesce(excluded.is_bulk, ${mailSignal.isBulk})`,
      },
    })
}

export async function reviewStoredMail() {
  const windowStart = subDays(new Date(), REPLY_WINDOW_DAYS - 1)
  let found = SIGNAL_BATCH_SIZE
  while (found === SIGNAL_BATCH_SIZE) {
    const mails = await db
      .select({
        id: mailMessage.id,
        senderAddress: mailMessage.senderAddress,
        textBody: mailMessage.textBody,
        receivedAt: mailMessage.receivedAt,
        isBulk: mailSignal.isBulk,
      })
      .from(mailMessage)
      .leftJoin(mailSignal, eq(mailSignal.messageId, mailMessage.id))
      .where(
        and(
          gte(mailMessage.receivedAt, windowStart),
          isNotNull(mailMessage.textBody),
          or(
            isNull(mailSignal.messageId),
            lt(mailSignal.version, SIGNAL_VERSION)
          )
        )
      )
      .limit(SIGNAL_BATCH_SIZE)
    await saveSignals(db, mails)
    found = mails.length
  }
}
