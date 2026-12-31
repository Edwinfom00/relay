"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { useThemeReveal } from "@/hooks/use-theme-reveal"
import { cn } from "@/lib/utils"

type ThemeSwitcherProps = {
  className?: string
}

const ICON_MOTION =
  "col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"

export function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const t = useTranslations("common.theme")
  const { toggleTheme } = useThemeReveal()

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-label={t("toggle")}
      className={cn("grid rounded-md bg-muted", className)}
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      <SunIcon
        className={cn(
          ICON_MOTION,
          "scale-100 rotate-0 opacity-100 dark:scale-0 dark:rotate-90 dark:opacity-0"
        )}
      />
      <MoonIcon
        className={cn(
          ICON_MOTION,
          "scale-0 -rotate-90 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100"
        )}
      />
    </Button>
  )
}
