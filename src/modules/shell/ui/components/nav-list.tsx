"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useFormatter, useTranslations } from "next-intl"
import {
  SidebarMenu,
  SidebarMenuBadge,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/modules/shell/@types"
import {
  DISPLAYED_COUNT_MAX,
  NAV_ROW_STEP_REM,
} from "@/modules/shell/constants"
import { useUpcomingAnnouncer } from "@/modules/shell/hooks/use-upcoming-announcer"
import { NavRow } from "./nav-row"

type NavListProps = {
  items: NavItem[]
  firstOrder?: number
  hidesSoon?: boolean
}

export function NavList({
  items,
  firstOrder = 0,
  hidesSoon = false,
}: NavListProps) {
  const t = useTranslations("shell")
  const format = useFormatter()
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()
  const announce = useUpcomingAnnouncer()
  const activeIndex = items.findIndex(({ href }) => href === pathname)

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-9 rounded-md bg-sidebar-accent transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          activeIndex < 0 && "opacity-0"
        )}
        style={{
          translate: `0 ${Math.max(activeIndex, 0) * NAV_ROW_STEP_REM}rem`,
        }}
      />
      <SidebarMenu className="gap-0.5">
        {items.map((item, index) => {
          const {
            id,
            label,
            icon,
            iconMotion,
            href,
            feature,
            count = 0,
            problem,
            menu,
          } = item
          const isActive = index === activeIndex
          return (
            <NavRow
              key={id}
              icon={icon}
              iconMotion={iconMotion}
              label={label}
              order={firstOrder + index}
              isActive={isActive}
              onClick={feature ? () => announce(feature) : undefined}
              render={
                href ? (
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setOpenMobile(false)}
                  />
                ) : undefined
              }
            >
              {feature && !hidesSoon && (
                <SidebarMenuBadge className="app-meta top-2! right-2 text-muted-foreground">
                  {t("upcoming.soon")}
                </SidebarMenuBadge>
              )}
              {count > 0 && (
                <>
                  <SidebarMenuBadge
                    key={count}
                    className={cn(
                      "app-meta top-2! right-2 text-muted-foreground peer-data-active/menu-button:font-medium motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-1",
                      problem &&
                        "text-destructive peer-data-active/menu-button:text-destructive",
                      menu &&
                        "max-md:right-8 md:group-focus-within/menu-item:invisible md:group-hover/menu-item:invisible md:group-has-aria-expanded/menu-item:invisible"
                    )}
                  >
                    <span aria-hidden="true">
                      {count > DISPLAYED_COUNT_MAX
                        ? `${DISPLAYED_COUNT_MAX}+`
                        : format.number(count)}
                    </span>
                    <span className="sr-only">
                      {problem ?? t("count", { count })}
                    </span>
                  </SidebarMenuBadge>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute top-1.5 right-1.5 hidden size-1.5 rounded-full bg-secondary ring-2 ring-sidebar group-data-[collapsible=icon]:block",
                      problem && "bg-destructive"
                    )}
                  />
                </>
              )}
              {menu}
            </NavRow>
          )
        })}
      </SidebarMenu>
    </div>
  )
}
