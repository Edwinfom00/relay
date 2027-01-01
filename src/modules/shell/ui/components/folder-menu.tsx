"use client"

import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenuAction, useSidebar } from "@/components/ui/sidebar"
import { openFolderDialog } from "@/hooks/use-folder-dialog"
import type { ShellFolder } from "@/modules/shell/@types"

type FolderMenuProps = {
  folder: ShellFolder
}

export function FolderMenu({ folder: { id, name } }: FolderMenuProps) {
  const t = useTranslations("shell.folders")
  const { setOpenMobile } = useSidebar()

  function open(kind: "edit" | "delete") {
    setOpenMobile(false)
    openFolderDialog({ kind, folderId: id })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuAction
            showOnHover
            aria-label={t("menu", { name })}
            className="top-2! right-2 text-muted-foreground"
          />
        }
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44 rounded-md">
        <DropdownMenuItem onClick={() => open("edit")}>
          <PencilIcon />
          {t("edit")}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => open("delete")}>
          <Trash2Icon />
          {t("delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
