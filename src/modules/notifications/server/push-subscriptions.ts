import "server-only"
import { and, eq, gt, ne } from "drizzle-orm"
import { db } from "@/db"
import { member, session } from "@/db/auth-schema"
import { mailbox, mailboxPermission } from "@/db/mailbox-schema"
import { pushSubscription } from "@/db/push-subscription-schema"
import type { Locale } from "@/lib/i18n/config"
import type { PushTarget } from "@/server/providers/web-push"

type SubscriptionOwner = {
  sessionId: string
  userId: string
  locale: Locale
}

export async function savePushSubscription(
  { sessionId, userId, locale }: SubscriptionOwner,
  { endpoint, p256dh, auth }: PushTarget
) {
  const subscription = { userId, locale, endpoint, p256dh, auth }
  await db.transaction(async (tx) => {
    await tx
      .delete(pushSubscription)
      .where(
        and(
          eq(pushSubscription.endpoint, endpoint),
          ne(pushSubscription.sessionId, sessionId)
        )
      )
    await tx
      .insert(pushSubscription)
      .values({ sessionId, ...subscription })
      .onConflictDoUpdate({
        target: pushSubscription.sessionId,
        set: { ...subscription, updatedAt: new Date() },
      })
  })
}

export async function removePushSubscription(sessionId: string) {
  await db
    .delete(pushSubscription)
    .where(eq(pushSubscription.sessionId, sessionId))
}

export async function forgetEndpoint(endpoint: string) {
  await db
    .delete(pushSubscription)
    .where(eq(pushSubscription.endpoint, endpoint))
}

export async function listMailboxSubscribers(mailboxId: string, userId?: string) {
  return db
    .select({
      endpoint: pushSubscription.endpoint,
      p256dh: pushSubscription.p256dh,
      auth: pushSubscription.auth,
      locale: pushSubscription.locale,
    })
    .from(mailboxPermission)
    .innerJoin(mailbox, eq(mailbox.id, mailboxPermission.mailboxId))
    .innerJoin(
      member,
      and(
        eq(member.organizationId, mailbox.workspaceId),
        eq(member.userId, mailboxPermission.userId)
      )
    )
    .innerJoin(
      pushSubscription,
      eq(pushSubscription.userId, mailboxPermission.userId)
    )
    .innerJoin(session, eq(session.id, pushSubscription.sessionId))
    .where(
      and(
        eq(mailboxPermission.mailboxId, mailboxId),
        eq(mailboxPermission.action, "read"),
        userId ? eq(mailboxPermission.userId, userId) : undefined,
        gt(session.expiresAt, new Date())
      )
    )
}

export type Subscriber = Awaited<
  ReturnType<typeof listMailboxSubscribers>
>[number]
