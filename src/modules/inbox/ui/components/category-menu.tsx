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
            variant="outline"
            size="sm"
            aria-label={`${t("reading.actions.sort")}: ${shown
              .map((category) => t(`categories.${category}`))
              .join(", ")}`}
            className="gap-2.5 rounded-md bg-muted/40 px-2 hover:bg-muted"
          />
        }
      >
        {shown.map((category) => {
          const Icon = CATEGORY_ICONS[category]
          return (
            <span key={category} className="flex items-center gap-1.5">
              <Icon
                aria-hidden="true"
                className="size-3.5 text-secondary dark:text-foreground"
              />
              {t(`categories.${category}`)}
            </span>
          )
        })}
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
