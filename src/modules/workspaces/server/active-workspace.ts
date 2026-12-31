import "server-only"
import { and, eq } from "drizzle-orm"
import { db } from "@/db"
import { member, organization, session } from "@/db/auth-schema"
import {
  getLastWorkspaceId,
  rememberWorkspace,
} from "@/modules/preferences/server"
import { ensurePersonalWorkspace } from "./personal-workspace"

async function setActiveWorkspace(sessionId: string, workspaceId: string) {
  await db
    .update(session)
    .set({ activeOrganizationId: workspaceId })
    .where(eq(session.id, sessionId))
}

async function findJoinedWorkspace(userId: string, workspaceId: string) {
  const [workspace] = await db
    .select({
      id: organization.id,
      name: organization.name,
      logo: organization.logo,
      type: organization.type,
    })
    .from(organization)
    .innerJoin(member, eq(member.organizationId, organization.id))
    .where(and(eq(member.userId, userId), eq(organization.id, workspaceId)))
    .limit(1)
  return workspace
}

export async function getActiveWorkspace(
  userId: string,
  workspaceId?: string | null
) {
  if (!workspaceId) return undefined
  return findJoinedWorkspace(userId, workspaceId)
}

export async function activateWorkspace(
  sessionId: string,
  userId: string,
  workspaceId: string
) {
  await setActiveWorkspace(sessionId, workspaceId)
  await rememberWorkspace(userId, workspaceId)
}

export async function restoreWorkspace(sessionId: string, userId: string) {
  const personalWorkspaceId = await ensurePersonalWorkspace(userId)
  const lastWorkspaceId = await getLastWorkspaceId(userId)
  const lastWorkspace = lastWorkspaceId
    ? await findJoinedWorkspace(userId, lastWorkspaceId)
    : undefined
  await setActiveWorkspace(sessionId, lastWorkspace?.id ?? personalWorkspaceId)
}
