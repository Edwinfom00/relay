"use client"

import { ChevronDownIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { MailboxTile } from "@/components/shared/mailbox-tile"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { sectionRoute, type MailSection } from "@/lib/mail-sections"
import type { InboxMailbox } from "@/modules/inbox/@types"

type MailboxPickerProps = {
  section: MailSection
  selectedId: string
  mailboxes: InboxMailbox[]
}

const EVERY_MAILBOX = "every"

export function MailboxPicker({
  section,
  selectedId,
  mailboxes,
}: MailboxPickerProps) {
  const t = useTranslations("inbox")
  const router = useRouter()
  const selected = mailboxes.find(({ id }) => id === selectedId)
  const label = selected?.address ?? t("filters.everyMailbox")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${t("filters.mailbox")}: ${label}`}
        className="app-meta -ml-1 flex max-w-full items-center gap-1 self-start rounded-sm px-1 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:text-foreground"
      >
        <span className="truncate">{label}</span>
        <ChevronDownIcon aria-hidden="true" className="size-3 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className="w-auto min-w-64 rounded-md p-1.5"
      >
        <DropdownMenuRadioGroup
          value={selected?.id ?? EVERY_MAILBOX}
          onValueChange={(value) =>
            router.push(
              sectionRoute(
                section,
                value === EVERY_MAILBOX ? undefined : String(value)
              )
            )
          }
        >
          <DropdownMenuRadioItem
            value={EVERY_MAILBOX}
            closeOnClick
            className="gap-2.5 px-2 py-1.5"
          >
            <MailboxTile />
            <span className="app-item">{t("filters.everyMailbox")}</span>
          </DropdownMenuRadioItem>
          {mailboxes.map(({ id, name, address, provider }) => (
            <DropdownMenuRadioItem
              key={id}
              value={id}
              closeOnClick
              className="gap-2.5 px-2 py-1.5"
            >
              <MailboxTile provider={provider} />
              <span className="flex min-w-0 flex-col">
                <span className="app-item truncate">{name || address}</span>
                {name && (
                  <span className="app-meta truncate text-muted-foreground">
                    {address}
                  </span>
                )}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
