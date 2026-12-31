"use client"

import { useTranslations } from "next-intl"
import {
  getPasswordStrength,
  PASSWORD_STRENGTH_LEVELS,
} from "@/lib/password-strength"
import { cn } from "@/lib/utils"

type PasswordStrengthProps = {
  password: string
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const t = useTranslations("common.password.strength")
  if (!password) return null

  const level = getPasswordStrength(password)
  const levelIndex = PASSWORD_STRENGTH_LEVELS.indexOf(level)
  const isStrong = level === "strong"

  return (
    <div className="flex items-center gap-3 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in">
      <div aria-hidden="true" className="flex flex-1 gap-1">
        {PASSWORD_STRENGTH_LEVELS.map((segment, index) => (
          <span key={segment} className="h-1 flex-1 overflow-hidden bg-muted">
            <span
              className={cn(
                "block h-full origin-left transition-[scale,background-color] duration-300 motion-reduce:transition-none",
                index <= levelIndex ? "scale-x-100" : "scale-x-0",
                isStrong ? "bg-secondary" : "bg-foreground"
              )}
            />
          </span>
        ))}
      </div>
      <p aria-live="polite" className="text-sm font-medium">
        <span className="sr-only">{t("label")} </span>
        {t(level)}
      </p>
    </div>
  )
}
