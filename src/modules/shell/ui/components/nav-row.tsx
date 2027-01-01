"use client"

import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import { NAV_ENTRANCE_STEP_MS } from "@/modules/shell/constants"

type NavRowProps = Pick<
  React.ComponentProps<typeof SidebarMenuButton>,
  | "render"
  | "isActive"
  | "onClick"
  | "aria-haspopup"
  | "aria-keyshortcuts"
> & {
  icon: React.ReactNode
  iconMotion?: string
  label: string
  order: number
  children?: React.ReactNode
}

export function NavRow({
  icon,
  iconMotion,
  label,
  order,
  isActive,
  children,
  ...props
}: NavRowProps) {
  return (
    <SidebarMenuItem
      className="motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-left-2"
      style={{ animationDelay: `${order * NAV_ENTRANCE_STEP_MS}ms` }}
    >
      <SidebarMenuButton
        isActive={isActive}
        tooltip={label}
        className="app-item h-9 gap-3 px-2.5 text-muted-foreground transition-colors group-has-data-[sidebar=menu-badge]/menu-item:pr-14 group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:p-2.5! hover:bg-sidebar-accent/60 hover:text-sidebar-foreground active:bg-sidebar-accent/60 data-active:bg-transparent data-active:font-medium data-active:text-sidebar-foreground"
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center transition-[translate,rotate,color] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] group-data-active/menu-button:text-secondary motion-reduce:transition-none dark:group-data-active/menu-button:text-sidebar-foreground",
            iconMotion
          )}
        >
          {icon}
        </span>
        <span>{label}</span>
      </SidebarMenuButton>
      {children}
    </SidebarMenuItem>
  )
}
