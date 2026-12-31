"use client"

import { CheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

type ListHeaderProps = {
  title: string
  canSelect: boolean
  onSelect: () => void
  children: React.ReactNode
}

export function ListHeader({
  title,
  canSelect,
  onSelect,
  children,
}: ListHeaderProps) {
  const t = useTranslations("inbox.selection")

  return (
    <header className="flex h-14 shrink-0 items-center gap-1.5 border-b pr-3 pl-4">
      <h1 className="app-title min-w-0 flex-1 truncate">{title}</h1>
      <Button
        variant="ghost"
        disabled={!canSelect}
        className="app-item rounded-md text-muted-foreground"
        onClick={onSelect}
      >
        <CheckIcon data-icon="inline-start" />
        {t("start")}
      </Button>
      <Separator orientation="vertical" className="my-auto h-4!" />
      {children}
    </header>
  )
}
