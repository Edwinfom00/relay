"use client"

import { XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Checkbox } from "@/components/ui/checkbox"
import { BULK_ACTIONS } from "@/modules/inbox/constants"
import { BULK_ACTION_ICONS } from "@/modules/inbox/constants/icons"
import type { ThreadSelection } from "@/modules/inbox/hooks/use-thread-selection"
import { PanelButton } from "./panel-button"
import { SettleButton } from "./settle-button"
import { SnoozeMenu } from "./snooze-menu"

type SelectionHeaderProps = {
  selection: ThreadSelection
}

export function SelectionHeader({ selection }: SelectionHeaderProps) {
  const t = useTranslations("inbox.selection")
  const { selectedIds, selectedThreads, hasAll, toggleAll, stopSelecting } =
    selection
  const count = selectedIds.length
  const needed = selectedThreads.filter(({ reply }) => reply)

  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b pr-3 pl-4 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in">
      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 pl-2">
        <Checkbox
          checked={hasAll}
          indeterminate={count > 0 && !hasAll}
          onCheckedChange={toggleAll}
          aria-label={t("all")}
          className="size-4.5"
        />
        <span aria-live="polite" className="app-item truncate">
          {t("count", { count })}
        </span>
      </label>
      {needed.length > 0 && (
        <SettleButton threads={needed} onDone={stopSelecting} />
      )}
      <SnoozeMenu
        threads={selectedThreads.filter(({ isInInbox }) => isInInbox)}
        onDone={stopSelecting}
      />
      {BULK_ACTIONS.map((action) => {
        const Icon = BULK_ACTION_ICONS[action]
        return (
          <PanelButton
            key={action}
            label={t(`actions.${action}`)}
            disabled={count === 0}
            onClick={() =>
              toast.info(
                t("notReady", { action: t(`actions.${action}`) }),
                { id: action, description: t("notReadyDescription") }
              )
            }
          >
            <Icon />
          </PanelButton>
        )
      })}
      <PanelButton label={t("stop")} onClick={stopSelecting}>
        <XIcon />
      </PanelButton>
    </header>
  )
}
