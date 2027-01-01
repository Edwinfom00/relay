"use client"

import { useState } from "react"
import { FolderPlusIcon, PlusIcon } from "lucide-react"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { MAIL_FOLDER_ICONS } from "@/components/shared/folder-icons"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  SidebarGroupAction,
  SidebarMenu,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { openFolderDialog } from "@/hooks/use-folder-dialog"
import { DEFAULT_FOLDER_ICON, NEW_FOLDER_KEY } from "@/lib/mail-folders"
import { folderRoute } from "@/lib/mail-sections"
import type { Shell } from "@/modules/shell/@types"
import { VISIBLE_FOLDERS_MAX } from "@/modules/shell/constants"
import { FolderMenu } from "./folder-menu"
import { NavGroup } from "./nav-group"
import { NavList } from "./nav-list"
import { NavRow } from "./nav-row"

type FolderGroupProps = Pick<Shell, "folders"> & {
  firstOrder: number
}

export function FolderGroup({ folders, firstOrder }: FolderGroupProps) {
  const t = useTranslations("shell")
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const [showsAll, setShowsAll] = useState(false)
  const visible = folders.filter(
    ({ id }, index) =>
      showsAll || index < VISIBLE_FOLDERS_MAX || folderRoute(id) === pathname
  )

  function createFolder() {
    setOpenMobile(false)
    openFolderDialog({ kind: "create" })
  }

  return (
    <NavGroup
      label={t("groups.folders")}
      className="group-data-[collapsible=icon]:hidden"
      action={
        <Tooltip>
          <TooltipTrigger
            render={
              <SidebarGroupAction
                aria-label={t("folders.new")}
                aria-keyshortcuts={NEW_FOLDER_KEY}
                className="top-2.5 right-5 text-muted-foreground hover:text-sidebar-foreground"
                onClick={createFolder}
              />
            }
          >
            <PlusIcon />
          </TooltipTrigger>
          <TooltipContent side="right" hidden={isMobile}>
            {t("folders.new")}
            <Kbd className="uppercase">{NEW_FOLDER_KEY}</Kbd>
          </TooltipContent>
        </Tooltip>
      }
    >
      <NavList
        firstOrder={firstOrder}
        items={visible.map((folder) => {
          const { id, name, icon, count } = folder
          const Icon = MAIL_FOLDER_ICONS[icon ?? DEFAULT_FOLDER_ICON]
          return {
            id,
            label: name,
            icon: <Icon />,
            iconMotion: "group-hover/menu-button:-rotate-6",
            href: folderRoute(id),
            count,
            menu: icon && <FolderMenu folder={folder} />,
          }
        })}
      />
      {folders.length === 0 && (
        <SidebarMenu>
          <NavRow
            icon={<FolderPlusIcon />}
            label={t("folders.new")}
            order={firstOrder}
            aria-haspopup="dialog"
            aria-keyshortcuts={NEW_FOLDER_KEY}
            onClick={createFolder}
          />
        </SidebarMenu>
      )}
      {folders.length > VISIBLE_FOLDERS_MAX && (
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={showsAll}
          className="app-meta mt-0.5 w-full justify-start rounded-md px-2.5 pl-9.5 text-muted-foreground aria-expanded:bg-transparent"
          onClick={() => setShowsAll(!showsAll)}
        >
          {showsAll
            ? t("fewerFolders")
            : t("allFolders", { count: folders.length })}
        </Button>
      )}
    </NavGroup>
  )
}
