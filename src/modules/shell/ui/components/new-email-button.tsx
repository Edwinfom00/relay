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
import { Kbd } from "@/components/ui/kbd"
import { writeMail } from "@/hooks/use-mail-composer"
import { useShortcuts } from "@/hooks/use-shortcuts"
import { NEW_MAIL_KEY } from "@/modules/shell/constants"
import { showSetup } from "@/modules/shell/hooks/use-workspace-setup"

type NewEmailButtonProps = {
  hasMailbox: boolean
}

export function NewEmailButton({ hasMailbox }: NewEmailButtonProps) {
  const t = useTranslations("shell.newEmail")
  const { state, isMobile, setOpenMobile } = useSidebar()

  function startMail() {
    setOpenMobile(false)
    if (hasMailbox) writeMail()
    else showSetup("connect")
  }

  useShortcuts({ [NEW_MAIL_KEY]: startMail })

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            aria-label={t("label")}
            className="app-item h-9 w-full gap-2 overflow-hidden rounded-md group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0"
            aria-keyshortcuts={NEW_MAIL_KEY}
            onClick={startMail}
          />
        }
      >
        <PenLineIcon className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] group-hover/button:-translate-y-0.5 group-hover/button:-rotate-12 motion-reduce:transition-none" />
        <span className="group-data-[collapsible=icon]:hidden">
          {t("label")}
        </span>
        <Kbd className="ml-auto bg-transparent text-current uppercase opacity-60 group-data-[collapsible=icon]:hidden max-md:hidden">
          {NEW_MAIL_KEY}
        </Kbd>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        hidden={state !== "collapsed" || isMobile}
      >
        {t("label")}
        <Kbd className="uppercase">{NEW_MAIL_KEY}</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
