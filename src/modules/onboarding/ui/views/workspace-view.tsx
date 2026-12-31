import { DEFAULT_WORKSPACE_LOGO } from "@/lib/workspace-logo"
import type { WorkspaceChoice } from "@/modules/onboarding/constants/workspace-choices"
import { getJoinedWorkspace } from "@/modules/onboarding/server/join-workspace"
import { requireStep } from "@/modules/onboarding/server/require-step"
import { OnboardingStage } from "@/modules/onboarding/ui/components/onboarding-stage"
import { WorkspaceSection } from "@/modules/onboarding/ui/components/workspace-section"
import {
  getFirstOrganization,
  getInvitingWorkspaceName,
} from "@/modules/workspaces/server"

export async function WorkspaceView() {
  const { user, session } = await requireStep("workspace")
  const [invitingWorkspace, joinedWorkspace, createdWorkspace] =
    await Promise.all([
      getInvitingWorkspaceName(user.email),
      getJoinedWorkspace(user.id, session.activeOrganizationId),
      getFirstOrganization(user.id),
    ])

  function resolveChoice(): WorkspaceChoice {
    if (invitingWorkspace || joinedWorkspace) return "join"
    return createdWorkspace &&
      createdWorkspace.id === session.activeOrganizationId
      ? "create"
      : "personal"
  }

  return (
    <OnboardingStage step="workspace">
      <WorkspaceSection
        userName={user.name}
        email={user.email}
        invitingWorkspace={invitingWorkspace}
        joinedWorkspace={joinedWorkspace?.name}
        defaultValues={{
          choice: resolveChoice(),
          organizationName: createdWorkspace?.name ?? "",
          address: createdWorkspace?.slug ?? "",
          logo: createdWorkspace?.logo ?? DEFAULT_WORKSPACE_LOGO,
          invitationCode: "",
        }}
      />
    </OnboardingStage>
  )
}
