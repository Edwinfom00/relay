"use client"

import { useState } from "react"
import { AlarmClockIcon, InboxIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { useShortcuts } from "@/hooks/use-shortcuts"
import type { ThreadItem } from "@/modules/inbox/@types"
import { READING_KEYS } from "@/modules/inbox/constants/reading"
import { useSnooze } from "@/modules/inbox/hooks/use-snooze"
import {
  MOMENT_POPOVER_CLASS_NAME,
  MOMENT_ROW_CLASS_NAME,
  MomentPicker,
} from "./moment-picker"

type SnoozeMenuProps = {
  threads: ThreadItem[]
  hasShortcut?: boolean
  onDone: () => void
}

export function SnoozeMenu({
  threads,
  hasShortcut = false,
  onDone,
}: SnoozeMenuProps) {
  const t = useTranslations("inbox.snooze")
  const [isOpen, setIsOpen] = useState(false)
  const { snooze, wake, isPending } = useSnooze(threads, onDone)
  const isWaiting =
    threads.length > 0 && threads.every(({ snooze: kept }) => kept?.isWaiting)
  const label = isWaiting ? t("change") : t("action")
  const isDisabled = isPending || threads.length === 0

  useShortcuts({
    [READING_KEYS.snooze]:
      hasShortcut && !isDisabled ? () => setIsOpen(true) : undefined,
  })

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        disabled={isDisabled}
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-keyshortcuts={hasShortcut ? READING_KEYS.snooze : undefined}
            title={
              hasShortcut
                ? `${label} (${READING_KEYS.snooze.toUpperCase()})`
                : label
            }
            className="rounded-md text-muted-foreground"
          />
        }
      >
        {isPending ? (
          <Spinner />
        ) : (
          <AlarmClockIcon
            className={
              isWaiting ? "text-secondary dark:text-foreground" : undefined
            }
          />
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={6}
        className={MOMENT_POPOVER_CLASS_NAME}
      >
        <MomentPicker
          purpose="snooze"
          title={t("title")}
          hint={t("hint")}
          onPick={(moment) => {
            setIsOpen(false)
            snooze(moment)
          }}
        >
          {isWaiting && (
            <button
              type="button"
              className={MOMENT_ROW_CLASS_NAME}
              onClick={() => {
                setIsOpen(false)
                wake()
              }}
            >
              <InboxIcon aria-hidden="true" />
              {t("wake")}
            </button>
          )}
        </MomentPicker>
      </PopoverContent>
    </Popover>
  )
}
