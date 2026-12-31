import "server-only"
import { generateId } from "better-auth"
import { and, eq } from "drizzle-orm"
import { db } from "@/db"
import { member, organization, session, user } from "@/db/auth-schema"
import {
  PERSONAL_WORKSPACE_TYPE,
  WORKSPACE_OWNER_ROLE,
} from "@/modules/workspaces/constants"

function personalWorkspaceSlug(userId: string) {
  return `personal-${userId}`
}

async function findPersonalWorkspaceId(userId: string) {
  const [workspace] = await db
    .select({ id: organization.id })
    .from(organization)
    .innerJoin(member, eq(member.organizationId, organization.id))
    .where(
      and(
        eq(member.userId, userId),
        eq(member.role, WORKSPACE_OWNER_ROLE),
        eq(organization.type, PERSONAL_WORKSPACE_TYPE)
      )
    )
    .limit(1)
  return workspace?.id
}

async function createPersonalWorkspace(userId: string) {
  return db.transaction(async (tx) => {
    const [owner] = await tx
      .select({ name: user.name })
      .from(user)
      .where(eq(user.id, userId))
    if (!owner) return undefined

    const createdAt = new Date()
    const [workspace] = await tx
      .insert(organization)
      .values({
        id: generateId(),
        name: owner.name,
        slug: personalWorkspaceSlug(userId),
        type: PERSONAL_WORKSPACE_TYPE,
        createdAt,
      })
      .onConflictDoNothing({ target: organization.slug })
      .returning({ id: organization.id })
    if (!workspace) return undefined

    await tx.insert(member).values({
      id: generateId(),
      organizationId: workspace.id,
      userId,
      role: WORKSPACE_OWNER_ROLE,
      createdAt,
    })
    return workspace.id
  })
}

async function ensurePersonalWorkspace(userId: string) {
  const workspaceId =
    (await findPersonalWorkspaceId(userId)) ??
    (await createPersonalWorkspace(userId)) ??
    (await findPersonalWorkspaceId(userId))
  if (!workspaceId) throw new Error("Personal workspace could not be created")
  return workspaceId
}

export async function activatePersonalWorkspace(
  sessionId: string,
  userId: string
) {
  const workspaceId = await ensurePersonalWorkspace(userId)
  await db
    .update(session)
    .set({ activeOrganizationId: workspaceId })
    .where(eq(session.id, sessionId))
}
