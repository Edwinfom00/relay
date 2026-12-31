"use client"

import { ChevronDownIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MAIL_CATEGORIES, type MailCategory } from "@/lib/mail-categories"
import { cn } from "@/lib/utils"
import { CATEGORY_ICONS } from "@/modules/inbox/constants/icons"
import { useThreadAction } from "@/modules/inbox/hooks/use-thread-action"

type CategoryMenuProps = {
  categories: MailCategory[]
}

export function CategoryMenu({ categories }: CategoryMenuProps) {
  const t = useTranslations("inbox")
  const announce = useThreadAction()
  const hasSorted = categories.some((category) => category !== "important")
  const shown: MailCategory[] = hasSorted
    ? categories
    : [...categories, "primary"]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label={`${t("reading.actions.sort")}: ${shown
              .map((category) => t(`categories.${category}`))
              .join(", ")}`}
            className="gap-1.5 rounded-md px-1"
          />
        }
      >
        <span className="flex overflow-hidden rounded-sm">
          {shown.map((category, index) => {
            const Icon = CATEGORY_ICONS[category]
            return (
              <span
                key={category}
                className={cn(
                  "flex size-5.5 items-center justify-center",
                  index % 2 === 0
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-primary text-primary-foreground"
                )}
              >
                <Icon aria-hidden="true" className="size-3" />
              </span>
            )
          })}
        </span>
        <ChevronDownIcon className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48 rounded-md">
        {MAIL_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category]
          return (
            <DropdownMenuCheckboxItem
              key={category}
              checked={shown.includes(category)}
              onCheckedChange={() => announce("sort")}
            >
              <Icon />
              {t(`categories.${category}`)}
            </DropdownMenuCheckboxItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
