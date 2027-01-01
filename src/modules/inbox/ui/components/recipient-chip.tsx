"use client"

import { XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { z } from "zod"
import { ComboboxChip } from "@/components/ui/combobox"
import { cn } from "@/lib/utils"
import type { MailContact } from "@/modules/inbox/@types"
import { SenderAvatar } from "./sender-avatar"

type RecipientChipProps = {
  address: string
  contact?: Pick<MailContact, "name" | "logo">
  onRemove: () => void
}

export function RecipientChip({
  address,
  contact,
  onRemove,
}: RecipientChipProps) {
  const t = useTranslations("inbox.reply")
  const isValid = z.email().safeParse(address).success
  const name = contact?.name ?? address

  return (
    <ComboboxChip
      showRemove={false}
      aria-label={name === address ? address : `${name}, ${address}`}
      title={address}
      className={cn(
        "app-item h-7.5 max-w-full min-w-0 justify-start gap-1.5 rounded-md border bg-background pr-1.5 pl-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:zoom-in-95 dark:bg-popover",
        !isValid && "border-destructive/40 pl-2 text-destructive"
      )}
    >
      {isValid && <SenderAvatar person={name} logo={contact?.logo} size="sm" />}
      <span className="truncate">{name}</span>
      <button
        type="button"
        aria-label={t("removeRecipient", { address })}
        className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onKeyDown={(event) => event.stopPropagation()}
        onClick={onRemove}
      >
        <XIcon aria-hidden="true" className="size-3" />
      </button>
    </ComboboxChip>
  )
}
