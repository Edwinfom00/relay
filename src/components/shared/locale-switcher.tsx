"use client"

import { useOptimistic, useTransition } from "react"
import { useLocale, useTranslations } from "next-intl"
import { FlagIcon } from "@/components/shared/flag-icon"
import { setLocaleAction } from "@/lib/i18n/actions"
import { LOCALES, type Locale } from "@/lib/i18n/config"
import { cn } from "@/lib/utils"

type LocaleSwitcherProps = {
  className?: string
}

export function LocaleSwitcher({ className }: LocaleSwitcherProps) {
  const t = useTranslations("common.locale")
  const locale = useLocale()
  const [selectedLocale, setSelectedLocale] = useOptimistic(locale)
  const [isPending, startTransition] = useTransition()
  const selectedIndex = LOCALES.indexOf(selectedLocale)

  function changeLocale(nextLocale: Locale) {
    if (nextLocale === selectedLocale) return
    startTransition(async () => {
      setSelectedLocale(nextLocale)
      await setLocaleAction(nextLocale)
    })
  }

  return (
    <div
      role="group"
      aria-label={t("label")}
      aria-busy={isPending}
      className={cn(
        "relative grid grid-cols-2 rounded-md bg-muted p-0.5",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-[6px] bg-background shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none dark:bg-card"
        style={{ transform: `translateX(${selectedIndex * 100}%)` }}
      />
      {LOCALES.map((option) => {
        const isSelected = option === selectedLocale
        return (
          <button
            key={option}
            type="button"
            lang={option}
            aria-label={t(option)}
            aria-pressed={isSelected}
            onClick={() => changeLocale(option)}
            className={cn(
              "relative flex h-8 items-center justify-center gap-2 rounded-[6px] px-3 text-xs font-medium uppercase outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
              isSelected
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <FlagIcon
              locale={option}
              className={cn(
                "transition-opacity",
                !isSelected && "opacity-60"
              )}
            />
            {option}
          </button>
        )
      })}
    </div>
  )
}
