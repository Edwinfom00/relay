"use client"

import { useEffect, useRef } from "react"
import { useTranslations } from "next-intl"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  closeCommandMenu,
  openCommandMenu,
  useCommandMenu,
} from "@/hooks/use-command-menu"
import { COMMAND_MENU_KEY } from "@/modules/inbox/constants/command"
import { forgetRecentThreads } from "@/modules/inbox/hooks/use-recent-threads"
import { CommandPanel, type CommandPanelProps } from "./command-panel"

type CommandMenuProps = Omit<CommandPanelProps, "onRun">

const OPEN_DIALOG = "[data-slot=dialog-content]"

export function CommandMenu(props: CommandMenuProps) {
  const t = useTranslations("inbox.command")
  const isOpen = useCommandMenu()
  const returnsFocus = useRef(true)

  useEffect(() => {
    function toggle(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.shiftKey) return
      if (!event.metaKey && !event.ctrlKey) return
      if (event.key.toLowerCase() !== COMMAND_MENU_KEY) return
      event.preventDefault()
      if (isOpen) closeCommandMenu()
      else if (!document.querySelector(OPEN_DIALOG)) openCommandMenu()
    }

    window.addEventListener("keydown", toggle)
    return () => window.removeEventListener("keydown", toggle)
  }, [isOpen])

  useEffect(
    () => () => {
      closeCommandMenu()
      forgetRecentThreads()
    },
    []
  )

  function run(action: () => void) {
    returnsFocus.current = false
    closeCommandMenu()
    action()
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closeCommandMenu()
      }}
      onOpenChangeComplete={() => {
        returnsFocus.current = true
      }}
    >
      <DialogContent
        showCloseButton={false}
        finalFocus={() => returnsFocus.current}
        className="top-3 flex max-h-[min(34rem,calc(100svh-1.5rem))] translate-y-0 flex-col gap-0 overflow-hidden rounded-md p-0 shadow-2xl sm:top-[12svh] sm:max-h-[min(34rem,76svh)] sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("description")}
        </DialogDescription>
        <CommandPanel {...props} onRun={run} />
      </DialogContent>
    </Dialog>
  )
}
