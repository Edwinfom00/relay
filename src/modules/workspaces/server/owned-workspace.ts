import "server-only"
import { generateId } from "better-auth"
import { and, eq } from "drizzle-orm"
import { db } from "@/db"
import { member, organization } from "@/db/auth-schema"
import type { WorkspaceType } from "@/modules/workspaces/constants"
import { WORKSPACE_OWNER_ROLE } from "@/modules/workspaces/constants"

type WorkspaceIdentity = {
  userId: string
  type: WorkspaceType
  slug: string
}

export async function findOwnedWorkspace({
  userId,
  type,
  slug,
}: WorkspaceIdentity) {
  const [workspace] = await db
    .select({ id: organization.id, name: organization.name })
    .from(organization)
    .innerJoin(member, eq(member.organizationId, organization.id))
    .where(
      and(
        eq(member.userId, userId),
        eq(member.role, WORKSPACE_OWNER_ROLE),
        eq(organization.type, type),
        eq(organization.slug, slug)
      )
    )
    .limit(1)
  return workspace
}

async function createOwnedWorkspace(
  { userId, type, slug }: WorkspaceIdentity,
  name: string
) {
  return db.transaction(async (tx) => {
    const createdAt = new Date()
    const [workspace] = await tx
      .insert(organization)
      .values({ id: generateId(), name, slug, type, createdAt })
      .onConflictDoNothing({ target: organization.slug })
      .returning({ id: organization.id, name: organization.name })
    if (!workspace) return undefined

    await tx.insert(member).values({
      id: generateId(),
      organizationId: workspace.id,
      userId,
      role: WORKSPACE_OWNER_ROLE,
      createdAt,
    })
    return workspace
  })
}

export async function ensureOwnedWorkspace(
  identity: WorkspaceIdentity,
  name: string
) {
  const workspace =
    (await findOwnedWorkspace(identity)) ??
    (await createOwnedWorkspace(identity, name)) ??
    (await findOwnedWorkspace(identity))
  if (!workspace) {
    throw new Error(`The ${identity.type} workspace could not be created`)
  }
  return workspace
}
