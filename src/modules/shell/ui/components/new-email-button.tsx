"use client"

import { PenLineIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useUpcomingAnnouncer } from "@/modules/shell/hooks/use-upcoming-announcer"

export function NewEmailButton() {
  const t = useTranslations("shell.upcoming.features.compose")
  const { state, isMobile } = useSidebar()
  const announce = useUpcomingAnnouncer()

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            aria-label={t("label")}
            className="app-item h-9 w-full gap-2 overflow-hidden rounded-md group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0"
            onClick={() => announce("compose")}
          />
        }
      >
        <PenLineIcon className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] group-hover/button:-translate-y-0.5 group-hover/button:-rotate-12 motion-reduce:transition-none" />
        <span className="group-data-[collapsible=icon]:hidden">
          {t("label")}
        </span>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        hidden={state !== "collapsed" || isMobile}
      >
        {t("label")}
      </TooltipContent>
    </Tooltip>
  )
}
