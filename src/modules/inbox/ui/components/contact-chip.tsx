"use client"

import { CopyIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { MailContact } from "@/modules/inbox/@types"
import { SenderAvatar } from "./sender-avatar"

type ContactChipProps = {
  contact: MailContact
}

export function ContactChip({ contact }: ContactChipProps) {
  const t = useTranslations("inbox.reading")
  const { name, address, logo, isOwn } = contact

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address)
      toast.success(t("addressCopied"))
    } catch {
      toast.error(t("copyFailed"))
    }
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="max-w-48 min-w-0 shrink rounded-md bg-muted/40 pr-2.5 pl-1 hover:bg-muted [&_[data-slot=avatar]]:size-5"
          />
        }
      >
        <SenderAvatar person={name} logo={logo} size="sm" />
        <span className="truncate">{isOwn ? t("you") : name}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="rounded-md">
        <div className="flex items-center gap-3">
          <SenderAvatar person={name} logo={logo} />
          <div className="min-w-0 flex-1">
            <p className="app-heading truncate">{name}</p>
            <p className="app-meta wrap-anywhere text-muted-foreground">
              {address}
            </p>
          </div>
        </div>
        {address && (
          <Button
            variant="outline"
            size="sm"
            className="rounded-md"
            onClick={copyAddress}
          >
            <CopyIcon data-icon="inline-start" />
            {t("copyAddress")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
