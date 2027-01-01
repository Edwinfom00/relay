"use client"

import { StarIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { QUICK_CONTACTS_MAX } from "@/modules/inbox/constants/composing"
import { useContactBook } from "@/modules/inbox/hooks/use-contact-book"
import { SenderAvatar } from "./sender-avatar"

type QuickContactsProps = {
  workspaceId: string
  onChoose: (address: string) => void
}

export function QuickContacts({ workspaceId, onChoose }: QuickContactsProps) {
  const t = useTranslations("inbox.contacts")
  const { contacts } = useContactBook(workspaceId)
  const offered = [
    ...contacts.filter(({ isFavorite }) => isFavorite),
    ...contacts.filter(({ isFavorite }) => !isFavorite),
  ].slice(0, QUICK_CONTACTS_MAX)
  if (offered.length === 0) return null

  return (
    <ul
      aria-label={t("quick")}
      className="flex flex-wrap gap-1.5 pt-1 pl-9 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-top-1"
    >
      {offered.map(({ address, name, logo, isFavorite }) => (
        <li key={address} className="min-w-0">
          <Button
            variant="outline"
            size="sm"
            title={address}
            aria-label={t("addContact", { name })}
            className="max-w-44 rounded-md border-dashed bg-transparent pr-2.5 pl-1 text-muted-foreground hover:text-foreground [&_[data-slot=avatar]]:size-5"
            onClick={() => onChoose(address)}
          >
            <SenderAvatar person={name} logo={logo} size="sm" />
            <span className="truncate">{name}</span>
            {isFavorite && (
              <StarIcon
                aria-hidden="true"
                className="size-3 fill-secondary text-secondary"
              />
            )}
          </Button>
        </li>
      ))}
    </ul>
  )
}
