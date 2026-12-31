"use client"

import { EllipsisIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"

type HistoryToggleProps = {
  isShown: boolean
  onToggle: () => void
}

export function HistoryToggle({ isShown, onToggle }: HistoryToggleProps) {
  const t = useTranslations("inbox.reading")
  const label = isShown ? t("hideHistory") : t("showHistory")

  return (
    <Button
      variant="ghost"
      size="xs"
      aria-expanded={isShown}
      aria-label={label}
      title={label}
      className="h-5 w-fit rounded-md bg-muted px-2 text-muted-foreground"
      onClick={onToggle}
    >
      <EllipsisIcon />
    </Button>
  )
}
