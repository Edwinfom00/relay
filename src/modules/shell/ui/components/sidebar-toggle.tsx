"use client"

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type SidebarToggleProps = {
  className?: string
}

export function SidebarToggle({ className }: SidebarToggleProps) {
  const t = useTranslations("shell")
  const { toggleSidebar, open, openMobile, isMobile } = useSidebar()
  const isOpen = isMobile ? openMobile : open
  const label = isOpen ? t("collapse") : t("expand")

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-expanded={isOpen}
            aria-keyshortcuts="Control+B Meta+B"
            className={cn(
              "rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground aria-expanded:bg-transparent aria-expanded:text-muted-foreground aria-expanded:hover:bg-sidebar-accent aria-expanded:hover:text-sidebar-foreground",
              className
            )}
            onClick={toggleSidebar}
          />
        }
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="fill-none stroke-current"
          strokeWidth="2"
        >
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <rect
            x="6"
            y="7"
            width="5"
            height="10"
            rx="1"
            stroke="none"
            className={cn(
              "origin-[6px_12px] fill-current transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none",
              isOpen
                ? "scale-x-100 group-hover/button:scale-x-60"
                : "scale-x-40 group-hover/button:scale-x-80"
            )}
          />
        </svg>
      </TooltipTrigger>
      <TooltipContent side={isOpen ? "bottom" : "right"} hidden={isMobile}>
        {label}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>B</Kbd>
        </KbdGroup>
      </TooltipContent>
    </Tooltip>
  )
}
