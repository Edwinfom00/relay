"use client"

import { ForwardIcon, ReplyIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import type { ReplyMode } from "@/modules/inbox/@types"
import { READING_KEYS } from "@/modules/inbox/constants/reading"
import { ReactionPicker } from "./reaction-picker"

type ReplyActionsProps = {
  hasShortcuts?: boolean
  onReply: (mode: ReplyMode) => void
}

const ACTIONS = [
  { mode: "reply", icon: ReplyIcon },
  { mode: "forward", icon: ForwardIcon },
] as const

export function ReplyActions({
  hasShortcuts = false,
  onReply,
}: ReplyActionsProps) {
  const t = useTranslations("inbox.reply.modes")

  return (
    <div className="flex items-center gap-2">
      {ACTIONS.map(({ mode, icon: Icon }) => (
        <Button
          key={mode}
          variant="outline"
          size="sm"
          aria-keyshortcuts={hasShortcuts ? READING_KEYS[mode] : undefined}
          className="rounded-md"
          onClick={() => onReply(mode)}
        >
          <Icon data-icon="inline-start" />
          {t(mode)}
          {hasShortcuts && (
            <Kbd className="h-4.5 min-w-4.5 uppercase max-md:hidden">
              {READING_KEYS[mode]}
            </Kbd>
          )}
        </Button>
      ))}
      <span className="ml-auto">
        <ReactionPicker hasShortcut={hasShortcuts} />
      </span>
    </div>
  )
}
