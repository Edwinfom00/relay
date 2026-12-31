"use client"

import { useState } from "react"
import { PlusIcon, SmileIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { EmojiPicker } from "@/components/shared/emoji-picker"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useShortcuts } from "@/hooks/use-shortcuts"
import { READING_KEYS, REACTIONS } from "@/modules/inbox/constants/reading"
import { useThreadAction } from "@/modules/inbox/hooks/use-thread-action"

type ReactionPickerProps = {
  hasShortcut: boolean
}

export function ReactionPicker({ hasShortcut }: ReactionPickerProps) {
  const t = useTranslations("inbox.reading")
  const announce = useThreadAction()
  const [isOpen, setIsOpen] = useState(false)
  const [showsEvery, setShowsEvery] = useState(false)

  useShortcuts({
    [READING_KEYS.react]: hasShortcut ? () => setIsOpen(true) : undefined,
  })

  function react() {
    setIsOpen(false)
    announce("react")
  }

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      onOpenChangeComplete={(opens) => {
        if (!opens) setShowsEvery(false)
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            aria-label={t("actions.react")}
            aria-keyshortcuts={hasShortcut ? READING_KEYS.react : undefined}
            className="rounded-md text-muted-foreground"
          />
        }
      >
        <SmileIcon />
        <PlusIcon className="size-3" />
        {hasShortcut && (
          <Kbd className="h-4.5 min-w-4.5 uppercase max-md:hidden">
            {READING_KEYS.react}
          </Kbd>
        )}
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={6}
        className="w-fit rounded-md p-1.5"
      >
        {showsEvery ? (
          <EmojiPicker onSelect={react} />
        ) : (
          <div className="flex items-center gap-0.5">
            {REACTIONS.map((reaction) => (
              <button
                key={reaction}
                type="button"
                aria-label={reaction}
                className="flex size-9 items-center justify-center rounded-md text-[1.375rem] leading-none outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
                onClick={react}
              >
                {reaction}
              </button>
            ))}
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("moreReactions")}
              title={t("moreReactions")}
              className="ml-1 size-9 rounded-md bg-muted text-muted-foreground"
              onClick={() => setShowsEvery(true)}
            >
              <PlusIcon />
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
