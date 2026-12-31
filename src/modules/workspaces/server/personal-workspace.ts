import "server-only"
import { and, eq } from "drizzle-orm"
import { db } from "@/db"
import { member, organization, user } from "@/db/auth-schema"
import {
  PERSONAL_WORKSPACE_TYPE,
  WORKSPACE_OWNER_ROLE,
} from "@/modules/workspaces/constants"
import { ensureOwnedWorkspace } from "./owned-workspace"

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

export async function ensurePersonalWorkspace(userId: string) {
  const existingId = await findPersonalWorkspaceId(userId)
  if (existingId) return existingId

  const [owner] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, userId))
  if (!owner) throw new Error("Personal workspace could not be created")

  const workspace = await ensureOwnedWorkspace(
    {
      userId,
      type: PERSONAL_WORKSPACE_TYPE,
      slug: `personal-${userId}`,
    },
    owner.name
  )
  return workspace.id
}
