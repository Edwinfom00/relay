import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import type { Shell } from "@/modules/shell/@types"
import type { SignOutAction } from "@/modules/shell/hooks/use-sign-out"
import { NewEmailButton } from "./new-email-button"
import { ShellNav, SupportNav } from "./shell-nav"
import { UserButton } from "./user-button"
import { SyncStage } from "./sync-stage"
import { WorkspaceSwitcher } from "./workspace-switcher"

type AppSidebarProps = {
  shell: Shell
  signOutAction: SignOutAction
}

export function AppSidebar({ shell, signOutAction }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" className="border-r-0!">
      <div className="sidebar-ink flex size-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
        <SidebarHeader className="gap-3 p-3">
          <WorkspaceSwitcher
            workspaces={shell.workspaces}
            activeWorkspaceId={shell.activeWorkspaceId}
            mailboxes={shell.mailboxes}
          />
          <NewEmailButton hasMailbox={shell.mailboxes.length > 0} />
        </SidebarHeader>
        <SidebarContent className="group-data-[collapsible=icon]:overflow-x-hidden group-data-[collapsible=icon]:overflow-y-auto">
          <ShellNav
            key={shell.activeWorkspaceId}
            mailboxes={shell.mailboxes}
            folders={shell.folders}
            mailboxCounts={shell.mailboxCounts}
          />
        </SidebarContent>
        <SidebarFooter className="shrink-0 border-t p-3">
          {shell.sync && (
            <SyncStage
              key={shell.activeWorkspaceId}
              workspaceId={shell.activeWorkspaceId}
              initialState={shell.sync}
            />
          )}
          <SupportNav />
          <UserButton
            user={shell.user}
            notificationAccess={shell.notificationAccess}
            signOutAction={signOutAction}
          />
        </SidebarFooter>
      </div>
    </Sidebar>
  )
}
