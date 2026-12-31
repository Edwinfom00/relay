"use client"

import { useTranslations } from "next-intl"
import type { Shell } from "@/modules/shell/@types"
import { useSwitchWorkspace } from "@/modules/shell/hooks/use-switch-workspace"
import { SidebarToggle } from "./sidebar-toggle"
import { WorkspaceMenu } from "./workspace-menu"
import { WorkspaceStamps } from "./workspace-stamps"

type WorkspaceSwitcherProps = Pick<
  Shell,
  "workspaces" | "activeWorkspaceId" | "mailboxes"
>

export function WorkspaceSwitcher({
  workspaces,
  activeWorkspaceId,
  mailboxes,
}: WorkspaceSwitcherProps) {
  const t = useTranslations("shell.workspaces")
  const { selectedId, switchWorkspace, isPending } =
    useSwitchWorkspace(activeWorkspaceId)
  const selected =
    workspaces.find(({ id }) => id === selectedId) ?? workspaces[0]
  const mailboxSummary =
    mailboxes.length === 1
      ? mailboxes[0].address
      : t("mailboxes", { count: mailboxes.length })

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-9 items-center justify-between gap-2 pl-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:pl-0">
        <WorkspaceStamps
          workspaces={workspaces}
          selectedId={selectedId}
          onSelect={switchWorkspace}
        />
        <SidebarToggle />
      </div>
      <WorkspaceMenu
        workspaces={workspaces}
        selected={selected}
        detail={
          selectedId === activeWorkspaceId ? mailboxSummary : t("switching")
        }
        isPending={isPending}
        onSelect={switchWorkspace}
      />
    </div>
  )
}
