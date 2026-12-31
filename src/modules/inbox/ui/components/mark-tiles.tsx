"use client"

import { CheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Toggle } from "@/components/ui/toggle"
import type { ThreadMark } from "@/modules/inbox/@types"
import { THREAD_MARKS } from "@/modules/inbox/constants"
import { MARK_ICONS } from "@/modules/inbox/constants/icons"

type MarkTilesProps = {
  selected: ThreadMark[]
  onToggle: (mark: ThreadMark) => void
}

export function MarkTiles({ selected, onToggle }: MarkTilesProps) {
  const t = useTranslations("inbox.marks")

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {THREAD_MARKS.map((mark) => {
        const Icon = MARK_ICONS[mark]
        const isSelected = selected.includes(mark)
        return (
          <Toggle
            key={mark}
            variant="outline"
            pressed={isSelected}
            onPressedChange={() => onToggle(mark)}
            className="app-item relative h-18 min-w-0 flex-col items-start justify-between rounded-md p-3 text-muted-foreground aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
          >
            <Icon aria-hidden="true" />
            <span className="max-w-full truncate">{t(mark)}</span>
            {isSelected && (
              <CheckIcon
                aria-hidden="true"
                className="absolute top-3 right-3 size-3.5! motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-50"
              />
            )}
          </Toggle>
        )
      })}
    </div>
  )
}
