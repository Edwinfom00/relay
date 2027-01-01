"use client"

import { CheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

type ListHeaderProps = {
  title: string
  detail?: React.ReactNode
  canSelect: boolean
  onSelect: () => void
  children: React.ReactNode
}

export function ListHeader({
  title,
  detail,
  canSelect,
  onSelect,
  children,
}: ListHeaderProps) {
  const t = useTranslations("inbox.selection")

  return (
    <header className="flex h-14 shrink-0 items-center gap-1.5 border-b pr-3 pl-4">
      <div className="flex min-w-0 flex-1 flex-col">
        <h1
          className={cn(
            "truncate",
            detail ? "app-heading leading-tight" : "app-title"
          )}
        >
          {title}
        </h1>
        {detail}
      </div>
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
