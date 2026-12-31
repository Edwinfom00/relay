"use client"

import { useState } from "react"
import { FolderIcon } from "lucide-react"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { folderRoute } from "@/lib/mail-sections"
import type { Shell } from "@/modules/shell/@types"
import { VISIBLE_FOLDERS_MAX } from "@/modules/shell/constants"
import { NavGroup } from "./nav-group"
import { NavList } from "./nav-list"

type FolderGroupProps = Pick<Shell, "folders"> & {
  firstOrder: number
}

export function FolderGroup({ folders, firstOrder }: FolderGroupProps) {
  const t = useTranslations("shell")
  const pathname = usePathname()
  const [showsAll, setShowsAll] = useState(false)
  const visible = folders.filter(
    ({ id }, index) =>
      showsAll || index < VISIBLE_FOLDERS_MAX || folderRoute(id) === pathname
  )

  return (
    <NavGroup
      label={t("groups.folders")}
      className="group-data-[collapsible=icon]:hidden"
    >
      <NavList
        firstOrder={firstOrder}
        items={visible.map(({ id, name }) => ({
          id,
          label: name,
          icon: <FolderIcon />,
          iconMotion: "group-hover/menu-button:-rotate-6",
          href: folderRoute(id),
        }))}
      />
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
