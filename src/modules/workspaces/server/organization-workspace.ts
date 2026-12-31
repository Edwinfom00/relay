import "server-only"
import { generateId } from "better-auth"
import { and, eq, like, ne, or } from "drizzle-orm"
import { db } from "@/db"
import { member, organization } from "@/db/auth-schema"
import {
  addressFromName,
  isWorkspaceAddress,
  WORKSPACE_ADDRESS_MAX_LENGTH,
} from "@/lib/workspace-address"
import {
  ORGANIZATION_WORKSPACE_TYPE,
  RESERVED_WORKSPACE_ADDRESSES,
  RESERVED_WORKSPACE_ADDRESS_PREFIXES,
  WORKSPACE_OWNER_ROLE,
} from "@/modules/workspaces/constants"

type OrganizationDetails = {
  name: string
  slug: string
  logo: string
}

type SaveOrganizationResult =
  | { status: "saved"; workspaceId: string }
  | { status: "address-taken" }

const UNIQUE_VIOLATION = "23505"

const SUGGESTION_SUFFIX_LENGTH = 4

function firstOrganizationId(userId: string) {
  return `first-organization-${userId}`
}

function isReservedAddress(address: string) {
  return (
    RESERVED_WORKSPACE_ADDRESSES.includes(address) ||
    RESERVED_WORKSPACE_ADDRESS_PREFIXES.some((prefix) =>
      address.startsWith(prefix)
    )
  )
}

function isUniqueViolation(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined
  return (
    typeof cause === "object" &&
    cause !== null &&
    "code" in cause &&
    cause.code === UNIQUE_VIOLATION
  )
}

export async function getFirstOrganization(userId: string) {
  const [workspace] = await db
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      logo: organization.logo,
    })
    .from(organization)
    .innerJoin(member, eq(member.organizationId, organization.id))
    .where(
      and(
        eq(organization.id, firstOrganizationId(userId)),
        eq(member.userId, userId),
        eq(member.role, WORKSPACE_OWNER_ROLE)
      )
    )
  return workspace
}

async function insertOrganization(
  userId: string,
  workspaceId: string,
  details: OrganizationDetails
) {
  await db.transaction(async (tx) => {
    const createdAt = new Date()
    const created = await tx
      .insert(organization)
      .values({
        id: workspaceId,
        type: ORGANIZATION_WORKSPACE_TYPE,
        createdAt,
        ...details,
      })
      .onConflictDoNothing({ target: organization.id })
      .returning({ id: organization.id })
    if (!created.length) return

    await tx.insert(member).values({
      id: generateId(),
      organizationId: workspaceId,
      userId,
      role: WORKSPACE_OWNER_ROLE,
      createdAt,
    })
  })
}

export async function saveFirstOrganization(
  userId: string,
  details: OrganizationDetails
): Promise<SaveOrganizationResult> {
  if (isReservedAddress(details.slug)) return { status: "address-taken" }

  try {
    const existing = await getFirstOrganization(userId)
    if (!existing) {
      await insertOrganization(userId, firstOrganizationId(userId), details)
    }

    const workspace = existing ?? (await getFirstOrganization(userId))
    if (!workspace) throw new Error("The organization could not be created")

    if (existing) {
      await db
        .update(organization)
        .set(details)
        .where(eq(organization.id, workspace.id))
    }
    return { status: "saved", workspaceId: workspace.id }
  } catch (error) {
    if (isUniqueViolation(error)) return { status: "address-taken" }
    throw error
  }
}

export async function createOrganization(
  userId: string,
  details: OrganizationDetails
): Promise<SaveOrganizationResult> {
  if (isReservedAddress(details.slug)) return { status: "address-taken" }

  const workspaceId = generateId()
  try {
    await insertOrganization(userId, workspaceId, details)
    return { status: "saved", workspaceId }
  } catch (error) {
    if (isUniqueViolation(error)) return { status: "address-taken" }
    throw error
  }
}

export async function checkWorkspaceAddress(
  address: string,
  firstOwnerId?: string
) {
  const base = addressFromName(
    address.slice(0, WORKSPACE_ADDRESS_MAX_LENGTH - SUGGESTION_SUFFIX_LENGTH)
  )
  const similar = await db
    .select({ slug: organization.slug })
    .from(organization)
    .where(
      and(
        firstOwnerId
          ? ne(organization.id, firstOrganizationId(firstOwnerId))
          : undefined,
        or(eq(organization.slug, address), like(organization.slug, `${base}-%`))
      )
    )
  const takenAddresses = new Set(similar.map(({ slug }) => slug))

  function isFree(candidate: string) {
    return (
      isWorkspaceAddress(candidate) &&
      !isReservedAddress(candidate) &&
      !takenAddresses.has(candidate)
    )
  }

  if (isFree(address)) return { isAvailable: true, suggestion: undefined }

  const suggestion = [`${base}-team`, `${base}-hq`, `${base}-2`, `${base}-3`]
    .filter((candidate) => candidate !== address)
    .find(isFree)
  return { isAvailable: false, suggestion }
}
