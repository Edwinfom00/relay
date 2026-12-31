"use client"

import { TicketIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { ComposerDialog } from "@/components/shared/composer-dialog"
import { useJoinWorkspace } from "@/modules/shell/hooks/use-join-workspace"
import { showSetup } from "@/modules/shell/hooks/use-workspace-setup"
import { INVITATION_CODE_ID, JoinWorkspaceForm } from "./join-workspace-form"

type JoinWorkspaceDialogProps = {
  isOpen: boolean
  email: string
}

export function JoinWorkspaceDialog({
  isOpen,
  email,
}: JoinWorkspaceDialogProps) {
  const t = useTranslations("shell")
  const invitation = useJoinWorkspace()

  return (
    <ComposerDialog
      isOpen={isOpen}
      isPending={invitation.isPending}
      context={
        <>
          <TicketIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {t("workspaces.label")}
        </>
      }
      title={t("setup.join.title")}
      description={t("setup.join.summary")}
      closeLabel={t("setup.close")}
      focusId={INVITATION_CODE_ID}
      onClose={() => showSetup()}
      onClosed={invitation.reset}
    >
      <JoinWorkspaceForm {...invitation} email={email} />
    </ComposerDialog>
  )
}
