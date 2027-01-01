"use client"

import { AlarmClockIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { ThreadItem } from "@/modules/inbox/@types"
import { useSnooze } from "@/modules/inbox/hooks/use-snooze"

type SnoozeNoticeProps = {
  thread: ThreadItem
  onWoken: () => void
}

export function SnoozeNotice({ thread, onWoken }: SnoozeNoticeProps) {
  const t = useTranslations("inbox.snooze")
  const { wake, isPending } = useSnooze([thread], onWoken)
  if (!thread.snooze?.isWaiting) return null

  return (
    <div className="flex shrink-0 items-center gap-2.5 border-b px-5 py-2 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in">
      <AlarmClockIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-secondary dark:text-foreground"
      />
      <p className="app-item min-w-0 flex-1">
        {t("waiting", { time: thread.snooze.label })}
      </p>
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        className="rounded-md"
        onClick={wake}
      >
        {isPending && <Spinner data-icon="inline-start" />}
        {t("wakeShort")}
      </Button>
    </div>
  )
}
