"use client"

import { SearchIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  SidebarMenu,
  SidebarMenuBadge,
  useSidebar,
} from "@/components/ui/sidebar"
import { openCommandMenu } from "@/hooks/use-command-menu"
import { NavRow } from "./nav-row"

export function SearchButton() {
  const t = useTranslations("shell.search")
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenu>
      <NavRow
        icon={<SearchIcon />}
        iconMotion="group-hover/menu-button:-rotate-12"
        label={t("label")}
        order={0}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => {
          setOpenMobile(false)
          openCommandMenu()
        }}
      >
        <SidebarMenuBadge className="top-2! right-2 px-0 max-md:hidden">
          <KbdGroup aria-hidden="true">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </SidebarMenuBadge>
      </NavRow>
    </SidebarMenu>
  )
}
