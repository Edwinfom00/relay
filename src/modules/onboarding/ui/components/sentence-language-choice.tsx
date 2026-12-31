"use client"

import { useTranslations } from "next-intl"
import { useChangeLocale } from "@/hooks/use-change-locale"
import { LOCALES } from "@/lib/i18n/config"
import { cn } from "@/lib/utils"

type SentenceLanguageChoiceProps = {
  disabled: boolean
}

export function SentenceLanguageChoice({
  disabled,
}: SentenceLanguageChoiceProps) {
  const t = useTranslations("onboarding.profile")
  const { selectedLocale, changeLocale, isPending } = useChangeLocale()

  return (
    <span
      role="group"
      aria-label={t("languageLabel")}
      aria-busy={isPending}
      className="flex items-baseline gap-x-[0.3em]"
    >
      {LOCALES.map((option) => {
        const isSelected = option === selectedLocale
        return (
          <button
            key={option}
            type="button"
            lang={option}
            aria-pressed={isSelected}
            disabled={disabled}
            onClick={() => changeLocale(option)}
            className={cn(
              "relative rounded-sm outline-none transition-colors duration-300 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60",
              isSelected
                ? "text-secondary dark:text-foreground"
                : "text-muted-foreground/60 hover:text-foreground"
            )}
          >
            {t(`languages.${option}`)}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-secondary transition-transform duration-500 ease-out motion-reduce:transition-none",
                isSelected ? "scale-x-100" : "scale-x-0"
              )}
            />
          </button>
        )
      })}
    </span>
  )
}
