"use client"

import { useTranslations } from "next-intl"
import type { MascotMood } from "@/components/shared/envelope-mascot"
import { useWorkspaceAddress } from "@/hooks/use-workspace-address"
import { INVITATION_CODE_LENGTH } from "@/lib/invitation-code"
import { PLATE_GAZE_RANGE } from "@/modules/onboarding/constants/workspace-wall"
import { useChooseWorkspace } from "@/modules/onboarding/hooks/use-choose-workspace"
import { checkWorkspaceAddressAction } from "@/modules/onboarding/server/actions"
import { CreateHint } from "@/modules/onboarding/ui/components/create-hint"
import { MascotPlate } from "@/modules/onboarding/ui/components/mascot-plate"
import { StampDesigner } from "@/modules/onboarding/ui/components/stamp-designer"
import { WorkspaceForm } from "@/modules/onboarding/ui/components/workspace-form"
import { WorkspaceWall } from "@/modules/onboarding/ui/components/workspace-wall"
import type { ChooseWorkspaceValues } from "@/modules/onboarding/validators/choose-workspace"

type WorkspaceSectionProps = {
  userName: string
  email: string
  invitingWorkspace?: string
  joinedWorkspace?: string
  defaultValues: ChooseWorkspaceValues
}

function gazeForCode(length: number) {
  return ((length / INVITATION_CODE_LENGTH) * 2 - 1) * PLATE_GAZE_RANGE
}

export function WorkspaceSection({
  userName,
  email,
  invitingWorkspace,
  joinedWorkspace,
  defaultValues,
}: WorkspaceSectionProps) {
  const t = useTranslations("onboarding.workspace")
  const workspace = useChooseWorkspace(defaultValues)
  const { choice, organizationName, address, invitationCode, isPending, form } =
    workspace
  const availability = useWorkspaceAddress({
    address,
    isActive: choice === "create",
    scope: "first",
    check: checkWorkspaceAddressAction,
  })
  const { errors } = form.formState
  const hasError = !!workspace.formError || !!errors.invitationCode

  function resolveMood(): MascotMood {
    if (isPending) return "sending"
    if (hasError) return "worried"
    return choice === "personal" ? "idle" : "watching"
  }

  function resolveJoinHint() {
    if (invitingWorkspace) {
      return t("joinHints.invited", { workspace: invitingWorkspace, email })
    }
    if (joinedWorkspace) {
      return t("joinHints.joined", { workspace: joinedWorkspace })
    }
    return t("joinHints.none", { email })
  }

  const hints = {
    personal: t("hints.personal"),
    create: (
      <CreateHint
        address={address}
        isTakenReported={!!errors.address}
        availability={availability}
        onUseAddress={workspace.changeAddress}
      />
    ),
    join: resolveJoinHint(),
  }

  const joinPlateName =
    invitingWorkspace ?? joinedWorkspace ?? t("platePlaceholder")

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-6 sm:px-8">
        <h1 className="site-lead text-center text-muted-foreground motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in">
          {t("title")}
        </h1>
        <WorkspaceForm {...workspace} hint={hints[choice]} />
      </div>
      <div
        inert={isPending}
        className="h-[clamp(15rem,40svh,32rem)] shrink-0 overflow-hidden pt-2"
      >
        <WorkspaceWall choice={choice} codeLength={invitationCode.length}>
          {choice === "create" ? (
            <StampDesigner
              name={organizationName}
              nameSeed={address}
              logo={workspace.logo}
              disabled={isPending}
              onSelect={workspace.selectLogo}
            />
          ) : (
            <MascotPlate
              name={choice === "join" ? joinPlateName : userName}
              mood={resolveMood()}
              gaze={choice === "join" ? gazeForCode(invitationCode.length) : 0}
            />
          )}
        </WorkspaceWall>
      </div>
    </>
  )
}
