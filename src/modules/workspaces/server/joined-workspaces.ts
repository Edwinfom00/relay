import "server-only"
import { asc, count, eq } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { member, organization } from "@/db/auth-schema"

const colleague = alias(member, "colleague")

export async function listJoinedWorkspaces(userId: string) {
  return db
    .select({
      id: organization.id,
      name: organization.name,
      logo: organization.logo,
      type: organization.type,
      memberCount: count(colleague.id),
    })
    .from(member)
    .innerJoin(organization, eq(organization.id, member.organizationId))
    .innerJoin(colleague, eq(colleague.organizationId, organization.id))
    .where(eq(member.userId, userId))
    .groupBy(organization.id, member.createdAt)
    .orderBy(asc(member.createdAt), asc(organization.id))
}
