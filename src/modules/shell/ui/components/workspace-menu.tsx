"use client"

import { ChevronsUpDownIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import type { ShellWorkspace } from "@/modules/shell/@types"
import { SetupMenuItems } from "./setup-menu-items"

type WorkspaceMenuProps = {
  workspaces: ShellWorkspace[]
  selected: ShellWorkspace
  detail: string
  isPending: boolean
  onSelect: (workspaceId: string) => void
}

export function WorkspaceMenu({
  workspaces,
  selected,
  detail,
  isPending,
  onSelect,
}: WorkspaceMenuProps) {
  const t = useTranslations("shell.workspaces")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("open", { name: selected.name })}
        className="flex h-12 w-full min-w-0 items-center gap-2 rounded-md px-2 text-left outline-none transition-colors group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-sidebar-accent"
      >
        <WorkspaceAvatar
          name={selected.name}
          logo={selected.logo}
          className="hidden size-9 group-data-[collapsible=icon]:flex"
        />
        <span
          key={selected.id}
          className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
        >
          <span className="app-heading truncate">{selected.name}</span>
          <span className="app-meta truncate text-muted-foreground">
            {detail}
          </span>
        </span>
        {isPending ? (
          <Spinner className="shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
        ) : (
          <ChevronsUpDownIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        sideOffset={6}
        className="min-w-64 rounded-md p-1.5"
      >
        <DropdownMenuRadioGroup
          value={selected.id}
          onValueChange={(workspaceId) => onSelect(String(workspaceId))}
        >
          <DropdownMenuLabel className="app-meta px-2 pt-1 pb-2">
            {t("label")}
          </DropdownMenuLabel>
          {workspaces.map(({ id, name, logo, isPersonal, memberCount }) => (
            <DropdownMenuRadioItem
              key={id}
              value={id}
              disabled={isPending}
              closeOnClick
              className="gap-2.5 px-2 py-1.5"
            >
              <WorkspaceAvatar name={name} logo={logo} className="size-8" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="app-item truncate">{name}</span>
                <span className="app-meta truncate text-muted-foreground">
                  {isPersonal
                    ? t("personal")
                    : t("members", { count: memberCount })}
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator className="my-1.5" />
        <SetupMenuItems />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
