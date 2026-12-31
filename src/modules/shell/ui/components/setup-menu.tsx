"use client"

import { PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SetupMenuItems } from "./setup-menu-items"

export function SetupMenu() {
  const t = useTranslations("shell.setup")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("open")}
        className="group/add flex size-9 shrink-0 items-center justify-center rounded-md border-2 border-dotted border-muted-foreground/50 text-muted-foreground outline-none transition-colors hover:border-sidebar-foreground hover:text-sidebar-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-sidebar-foreground data-popup-open:text-sidebar-foreground"
      >
        <PlusIcon
          aria-hidden="true"
          className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] group-hover/add:rotate-90 group-data-popup-open/add:rotate-45 motion-reduce:transition-none"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        sideOffset={6}
        className="w-auto min-w-64 rounded-md p-1.5"
      >
        <SetupMenuItems />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
