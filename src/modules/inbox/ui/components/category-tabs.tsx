"use client"

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { InboxCategory } from "@/modules/inbox/@types"
import { INBOX_CATEGORIES } from "@/modules/inbox/constants"
import { CATEGORY_ICONS } from "@/modules/inbox/constants/icons"

type CategoryTabsProps = {
  selected: InboxCategory
  onSelect: (category: InboxCategory) => void
  onPreview: (category: InboxCategory) => void
}

export function CategoryTabs({
  selected,
  onSelect,
  onPreview,
}: CategoryTabsProps) {
  const t = useTranslations("inbox")

  return (
    <div role="group" aria-label={t("categoriesLabel")} className="flex gap-1.5">
      {INBOX_CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category]
        const isSelected = category === selected
        return (
          <Tooltip key={category}>
            <TooltipTrigger
              render={
                <Button
                  variant={isSelected ? "secondary" : "ghost"}
                  aria-label={t(`categories.${category}`)}
                  aria-pressed={isSelected}
                  className={cn(
                    "app-item h-9 min-w-0 shrink basis-9 gap-2 overflow-hidden rounded-md px-0 transition-[flex-grow,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isSelected
                      ? "grow"
                      : "grow-0 bg-muted text-muted-foreground hover:text-foreground dark:hover:bg-accent"
                  )}
                  onClick={() => onSelect(category)}
                  onPointerEnter={() => onPreview(category)}
                  onFocus={() => onPreview(category)}
                />
              }
            >
              <Icon />
              {isSelected && (
                <span className="truncate motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in">
                  {t(`categories.${category}`)}
                </span>
              )}
            </TooltipTrigger>
            <TooltipContent side="bottom" hidden={isSelected}>
              {t(`categories.${category}`)}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}
