"use client"

import { Building2Icon } from "lucide-react"
import { useTranslations } from "next-intl"
import { ComposerDialog } from "@/components/shared/composer-dialog"
import { useCreateWorkspace } from "@/modules/shell/hooks/use-create-workspace"
import { showSetup } from "@/modules/shell/hooks/use-workspace-setup"
import { CreateWorkspaceForm, WORKSPACE_NAME_ID } from "./create-workspace-form"

type CreateWorkspaceDialogProps = {
  isOpen: boolean
}

export function CreateWorkspaceDialog({ isOpen }: CreateWorkspaceDialogProps) {
  const t = useTranslations("shell")
  const workspace = useCreateWorkspace()

  return (
    <ComposerDialog
      isOpen={isOpen}
      isPending={workspace.isPending}
      context={
        <>
          <Building2Icon aria-hidden="true" className="size-3.5 shrink-0" />
          {t("workspaces.label")}
        </>
      }
      title={t("setup.create.title")}
      description={t("setup.create.summary")}
      closeLabel={t("setup.close")}
      focusId={WORKSPACE_NAME_ID}
      onClose={() => showSetup()}
      onClosed={workspace.reset}
    >
      <CreateWorkspaceForm {...workspace} />
    </ComposerDialog>
  )
}
