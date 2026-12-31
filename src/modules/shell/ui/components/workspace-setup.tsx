"use client"

import type { Shell } from "@/modules/shell/@types"
import { useSetupNotice } from "@/modules/shell/hooks/use-setup-notice"
import { useWorkspaceSetup } from "@/modules/shell/hooks/use-workspace-setup"
import { ConnectMailboxDialog } from "./connect-mailbox-dialog"
import { CreateWorkspaceDialog } from "./create-workspace-dialog"
import { JoinWorkspaceDialog } from "./join-workspace-dialog"

type WorkspaceSetupProps = Pick<
  Shell,
  "workspaces" | "activeWorkspaceId" | "copiedProviders"
> & {
  email: string
}

export function WorkspaceSetup({
  workspaces,
  activeWorkspaceId,
  copiedProviders,
  email,
}: WorkspaceSetupProps) {
  const { setup, notice, issue, provider } = useWorkspaceSetup()
  const active =
    workspaces.find(({ id }) => id === activeWorkspaceId) ?? workspaces[0]

  useSetupNotice(notice, setup)

  return (
    <>
      <CreateWorkspaceDialog isOpen={setup === "create"} />
      <JoinWorkspaceDialog isOpen={setup === "join"} email={email} />
      <ConnectMailboxDialog
        isOpen={setup === "connect"}
        workspace={active}
        copiedProviders={copiedProviders}
        issue={issue}
        issueProvider={provider}
      />
    </>
  )
}
