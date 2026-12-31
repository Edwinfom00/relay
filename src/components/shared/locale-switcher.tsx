"use client"

import { useTransition } from "react"
import { LanguagesIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import { setLocaleAction } from "@/lib/i18n/actions"
import { LOCALES } from "@/lib/i18n/config"
import { cn } from "@/lib/utils"

type LocaleSwitcherProps = {
  className?: string
}

export function LocaleSwitcher({ className }: LocaleSwitcherProps) {
  const t = useTranslations("common.locale")
  const locale = useLocale()
  const [isPending, startTransition] = useTransition()

  function changeLocale(nextLocale: unknown) {
    if (nextLocale === locale) return
    startTransition(() => setLocaleAction(nextLocale))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label={t("label")}
            disabled={isPending}
            className={cn("rounded-md text-muted-foreground", className)}
          />
        }
      >
        {isPending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <LanguagesIcon data-icon="inline-start" />
        )}
        {t(locale)}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuRadioGroup value={locale} onValueChange={changeLocale}>
          {LOCALES.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} lang={option}>
              {t(option)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
