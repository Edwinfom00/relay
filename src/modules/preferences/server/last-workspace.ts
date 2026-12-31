import "server-only"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { userPreference } from "@/db/preferences-schema"

export async function getLastWorkspaceId(userId: string) {
  const [preferences] = await db
    .select({ lastWorkspaceId: userPreference.lastWorkspaceId })
    .from(userPreference)
    .where(eq(userPreference.userId, userId))
  return preferences?.lastWorkspaceId
}

export async function rememberWorkspace(userId: string, workspaceId: string) {
  await db
    .update(userPreference)
    .set({ lastWorkspaceId: workspaceId })
    .where(eq(userPreference.userId, userId))
}
