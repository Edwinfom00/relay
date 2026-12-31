"use client"

import { useState } from "react"
import { PlusIcon, SmileIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { REACTIONS } from "@/modules/inbox/constants/reading"
import { useThreadAction } from "@/modules/inbox/hooks/use-thread-action"

export function ReactionPicker() {
  const t = useTranslations("inbox.reading")
  const announce = useThreadAction()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            aria-label={t("actions.react")}
            className="gap-1 rounded-md border-dashed text-muted-foreground"
          />
        }
      >
        <SmileIcon />
        <PlusIcon className="size-3" />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-fit flex-row gap-0.5 rounded-md p-1"
      >
        {REACTIONS.map((reaction) => (
          <Button
            key={reaction}
            variant="ghost"
            size="icon"
            className="rounded-md text-base"
            onClick={() => {
              setIsOpen(false)
              announce("react")
            }}
          >
            {reaction}
          </Button>
        ))}
      </PopoverContent>
    </Popover>
  )
}
