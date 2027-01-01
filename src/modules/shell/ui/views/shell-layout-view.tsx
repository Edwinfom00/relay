import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { signOutAction } from "@/modules/auth/server"
import {
  SIDEBAR_WIDTH,
  SIDEBAR_WIDTH_ICON,
} from "@/modules/shell/constants"
import {
  getShell,
  getSidebarDefaultOpen,
} from "@/modules/shell/server/queries"
import { AppSidebar } from "@/modules/shell/ui/components/app-sidebar"
import { MailArrivals } from "@/modules/shell/ui/components/mail-arrivals"
import { MobileBar } from "@/modules/shell/ui/components/mobile-bar"
import { NewMailListener } from "@/modules/shell/ui/components/new-mail-listener"
import { NotificationPrompt } from "@/modules/shell/ui/components/notification-prompt"
import { WorkspaceSetup } from "@/modules/shell/ui/components/workspace-setup"

type ShellLayoutViewProps = {
  children: React.ReactNode
}

const SIDEBAR_SIZES = {
  "--sidebar-width": SIDEBAR_WIDTH,
  "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
} as React.CSSProperties

export async function ShellLayoutView({ children }: ShellLayoutViewProps) {
  const [shell, defaultOpen] = await Promise.all([
    getShell(),
    getSidebarDefaultOpen(),
  ])

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={SIDEBAR_SIZES}
      className="**:data-[slot=sidebar-container]:duration-300 **:data-[slot=sidebar-container]:ease-[cubic-bezier(0.22,1,0.36,1)] **:data-[slot=sidebar-gap]:duration-300 **:data-[slot=sidebar-gap]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:**:data-[slot=sidebar-container]:transition-none motion-reduce:**:data-[slot=sidebar-gap]:transition-none"
    >
      <NewMailListener
        key={shell.activeWorkspaceId}
        workspaceId={shell.activeWorkspaceId}
        initialChange={shell.lastMailChange}
      />
      <MailArrivals
        workspaces={shell.workspaces}
        activeWorkspaceId={shell.activeWorkspaceId}
      />
      <AppSidebar shell={shell} signOutAction={signOutAction} />
      <SidebarInset className="min-w-0 has-data-folded-mail:[--mail-tray:3rem] max-md:has-data-folded-mail:[--mail-tray:3.5rem]">
        <MobileBar />
        {children}
      </SidebarInset>
      <WorkspaceSetup
        workspaces={shell.workspaces}
        activeWorkspaceId={shell.activeWorkspaceId}
        copiedProviders={shell.copiedProviders}
        email={shell.user.email}
      />
      {shell.notificationAccess && (
        <NotificationPrompt access={shell.notificationAccess} />
      )}
    </SidebarProvider>
  )
}
