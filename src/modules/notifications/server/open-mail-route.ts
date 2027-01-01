import "server-only"
import { and, desc, eq, exists } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { member } from "@/db/auth-schema"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"
import { mailboxPermission } from "@/db/mailbox-schema"
import type { Session } from "@/lib/auth"
import { errorCode } from "@/lib/error-code"
import { openedMailUrl } from "@/lib/mail-arrival"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import { activateWorkspace } from "@/modules/workspaces/server"

const announced = alias(mailMessage, "announced")

const isInInbox = exists(
  db
    .select({ id: mailFolder.id })
    .from(mailMessageFolder)
    .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
    .where(
      and(
        eq(mailMessageFolder.messageId, mailMessage.id),
        eq(mailFolder.kind, "inbox")
      )
    )
)

async function findNewestInThread(userId: string, messageId: string) {
  const [newest] = await db
    .select({ id: mailMessage.id, workspaceId: mailMessage.workspaceId })
    .from(announced)
    .innerJoin(
      mailMessage,
      and(
        eq(mailMessage.mailboxId, announced.mailboxId),
        eq(mailMessage.providerThreadId, announced.providerThreadId)
      )
    )
    .innerJoin(
      mailboxPermission,
      and(
        eq(mailboxPermission.mailboxId, announced.mailboxId),
        eq(mailboxPermission.userId, userId),
        eq(mailboxPermission.action, "read")
      )
    )
    .innerJoin(
      member,
      and(
        eq(member.organizationId, announced.workspaceId),
        eq(member.userId, userId)
      )
    )
    .where(and(eq(announced.id, messageId), isInInbox))
    .orderBy(desc(mailMessage.receivedAt))
    .limit(1)
  return newest
}

async function findDestination({ user, session }: Session, messageId: string) {
  try {
    const mail = await findNewestInThread(user.id, messageId)
    if (!mail) return MAIL_SECTION_ROUTES.inbox
    if (session.activeOrganizationId !== mail.workspaceId) {
      await activateWorkspace(session.id, user.id, mail.workspaceId)
    }
    return openedMailUrl(mail.id)
  } catch (error) {
    console.error("[notifications] Mail was not opened", errorCode(error))
    return MAIL_SECTION_ROUTES.inbox
  }
}

export async function handleOpenMailRequest(
  _request: Request,
  { params }: { params: Promise<{ messageId: string }> }
) {
  const [{ messageId }, session] = await Promise.all([
    params,
    requireVerifiedSession(),
  ])
  redirect(await findDestination(session, messageId))
}
