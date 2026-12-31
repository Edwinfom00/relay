import "server-only"
import { createHmac, randomInt, timingSafeEqual } from "node:crypto"
import { and, desc, eq, gt, inArray, lt, sql } from "drizzle-orm"
import { db } from "@/db"
import { invitation, organization } from "@/db/auth-schema"
import { invitationCode } from "@/db/invitation-code-schema"
import { INVITATION_CODE_LENGTH } from "@/lib/invitation-code"
import { INVITATION_CODE_MAX_ATTEMPTS } from "@/modules/workspaces/constants"

type InvitationCodeResult =
  | { status: "matched"; invitationId: string; workspaceId: string }
  | { status: "invalid" }
  | { status: "locked" }

function hashCode(invitationId: string, code: string) {
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not set")
  return createHmac("sha256", secret)
    .update(`invitation-code:${invitationId}:${code}`)
    .digest("hex")
}

function isSameHash(first: string, second: string) {
  return timingSafeEqual(Buffer.from(first, "hex"), Buffer.from(second, "hex"))
}

function isPendingFor(email: string) {
  return and(
    eq(sql`lower(${invitation.email})`, email.toLowerCase()),
    eq(invitation.status, "pending"),
    gt(invitation.expiresAt, new Date())
  )
}

export async function issueInvitationCode(invitationId: string) {
  const code = String(randomInt(10 ** INVITATION_CODE_LENGTH)).padStart(
    INVITATION_CODE_LENGTH,
    "0"
  )
  const issued = {
    codeHash: hashCode(invitationId, code),
    attempts: 0,
    createdAt: new Date(),
  }
  await db
    .insert(invitationCode)
    .values({ invitationId, ...issued })
    .onConflictDoUpdate({ target: invitationCode.invitationId, set: issued })
  return code
}

export async function getInvitingWorkspaceName(email: string) {
  const [pending] = await db
    .select({ name: organization.name })
    .from(invitation)
    .innerJoin(organization, eq(organization.id, invitation.organizationId))
    .where(isPendingFor(email))
    .orderBy(desc(invitation.createdAt))
    .limit(1)
  return pending?.name
}

export async function checkInvitationCode(
  email: string,
  code: string
): Promise<InvitationCodeResult> {
  const pending = await db
    .select({ id: invitation.id, workspaceId: invitation.organizationId })
    .from(invitation)
    .where(isPendingFor(email))
  if (!pending.length) return { status: "invalid" }

  const candidates = await db
    .update(invitationCode)
    .set({ attempts: sql`${invitationCode.attempts} + 1` })
    .where(
      and(
        inArray(
          invitationCode.invitationId,
          pending.map(({ id }) => id)
        ),
        lt(invitationCode.attempts, INVITATION_CODE_MAX_ATTEMPTS)
      )
    )
    .returning({
      invitationId: invitationCode.invitationId,
      codeHash: invitationCode.codeHash,
    })
  if (!candidates.length) return { status: "locked" }

  const match = candidates.find(({ invitationId, codeHash }) =>
    isSameHash(codeHash, hashCode(invitationId, code))
  )
  const matched = pending.find(({ id }) => id === match?.invitationId)
  if (!matched) return { status: "invalid" }

  return {
    status: "matched",
    invitationId: matched.id,
    workspaceId: matched.workspaceId,
  }
}
