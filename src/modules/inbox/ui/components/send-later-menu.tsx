"use client"

import { useTranslations } from "next-intl"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { LocalMoment } from "@/lib/local-moment"
import { MOMENT_POPOVER_CLASS_NAME, MomentPicker } from "./moment-picker"

type SendLaterMenuProps = {
  isOpen: boolean
  trigger: React.ReactElement
  side?: "top" | "bottom"
  onOpenChange: (isOpen: boolean) => void
  onPick: (moment: LocalMoment) => void
  children: React.ReactNode
}

export function SendLaterMenu({
  isOpen,
  trigger,
  side = "bottom",
  onOpenChange,
  onPick,
  children,
}: SendLaterMenuProps) {
  const t = useTranslations("inbox.schedule")

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger render={trigger}>{children}</PopoverTrigger>
      <PopoverContent
        side={side}
        align="end"
        sideOffset={6}
        className={MOMENT_POPOVER_CLASS_NAME}
      >
        <MomentPicker
          purpose="send"
          title={t("title")}
          hint={t("hint")}
          onPick={(moment) => {
            onOpenChange(false)
            onPick(moment)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
