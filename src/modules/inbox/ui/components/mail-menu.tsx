"use client"

import { CopyIcon, EllipsisVerticalIcon, TextIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { MailContent } from "@/modules/inbox/@types"

type MailMenuProps = {
  content: MailContent
  showsPlainText: boolean
  onTogglePlainText: () => void
}

export function MailMenu({
  content,
  showsPlainText,
  onTogglePlainText,
}: MailMenuProps) {
  const t = useTranslations("inbox.reading")

  async function copyText() {
    try {
      await navigator.clipboard.writeText(content.text)
      toast.success(t("textCopied"))
    } catch {
      toast.error(t("copyFailed"))
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("messageMenu")}
            className="rounded-md text-muted-foreground"
          />
        }
      >
        <EllipsisVerticalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-md">
        <DropdownMenuItem onClick={copyText}>
          <CopyIcon />
          {t("copyText")}
        </DropdownMenuItem>
        {content.html && (
          <DropdownMenuItem onClick={onTogglePlainText}>
            <TextIcon />
            {showsPlainText ? t("showFormatted") : t("showPlainText")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
