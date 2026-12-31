import "server-only"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import type { OnboardingFieldErrors } from "@/modules/onboarding/@types"
import { ONBOARDING_VALIDATION_MESSAGES } from "@/modules/onboarding/constants/steps"
import {
  checkInvitationCode,
  getActiveWorkspace,
  getFirstOrganization,
} from "@/modules/workspaces/server"

export type WorkspaceTarget =
  | { ok: true; workspaceId: string }
  | { ok: false; fieldErrors: OnboardingFieldErrors }

type JoinRequest = {
  userId: string
  email: string
  activeWorkspaceId?: string | null
  code: string
}

export async function getJoinedWorkspace(
  userId: string,
  activeWorkspaceId?: string | null
) {
  const [active, created] = await Promise.all([
    getActiveWorkspace(userId, activeWorkspaceId),
    getFirstOrganization(userId),
  ])
  const isJoined = active?.type === "organization" && active.id !== created?.id
  return isJoined ? active : undefined
}

export async function joinWorkspace({
  userId,
  email,
  activeWorkspaceId,
  code,
}: JoinRequest): Promise<WorkspaceTarget> {
  if (!code) {
    const joined = await getJoinedWorkspace(userId, activeWorkspaceId)
    return joined
      ? { ok: true, workspaceId: joined.id }
      : {
          ok: false,
          fieldErrors: {
            invitationCode: [
              ONBOARDING_VALIDATION_MESSAGES.invitationCodeIncomplete,
            ],
          },
        }
  }

  const result = await checkInvitationCode(email, code)
  if (result.status === "locked") {
    return {
      ok: false,
      fieldErrors: {
        invitationCode: [ONBOARDING_VALIDATION_MESSAGES.invitationCodeLocked],
      },
    }
  }
  if (result.status === "invalid") {
    return {
      ok: false,
      fieldErrors: {
        invitationCode: [ONBOARDING_VALIDATION_MESSAGES.invitationCodeInvalid],
      },
    }
  }

  await auth.api.acceptInvitation({
    body: { invitationId: result.invitationId },
    headers: await headers(),
  })
  return { ok: true, workspaceId: result.workspaceId }
}
