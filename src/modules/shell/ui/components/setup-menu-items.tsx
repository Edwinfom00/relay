"use client"

import { useTranslations } from "next-intl"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useSidebar } from "@/components/ui/sidebar"
import { WORKSPACE_SETUPS, type WorkspaceSetup } from "@/lib/workspace-setup"
import { SETUP_ICONS } from "@/modules/shell/constants/setup-icons"
import { showSetup } from "@/modules/shell/hooks/use-workspace-setup"

export function SetupMenuItems() {
  const t = useTranslations("shell.setup")
  const { setOpenMobile } = useSidebar()

  function open(setup: WorkspaceSetup) {
    setOpenMobile(false)
    showSetup(setup)
  }

  return WORKSPACE_SETUPS.map((setup) => {
    const Icon = SETUP_ICONS[setup]
    return (
      <DropdownMenuItem
        key={setup}
        className="group/setup gap-2.5 px-2 py-1.5"
        onClick={() => open(setup)}
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-background text-muted-foreground transition-colors group-focus/setup:text-foreground"
        >
          <Icon />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="app-item">{t(`${setup}.title`)}</span>
          <span className="app-meta text-muted-foreground">
            {t(`${setup}.summary`)}
          </span>
        </span>
      </DropdownMenuItem>
    )
  })
}
