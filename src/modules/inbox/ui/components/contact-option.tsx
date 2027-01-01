"use client"

import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { StarIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import type { KnownContact } from "@/modules/inbox/@types"
import { MatchedText } from "./matched-text"
import { SenderAvatar } from "./sender-avatar"

type ContactOptionProps = {
  contact: KnownContact
  query: string
  onToggleFavorite: () => void
}

function stopEvent(event: React.SyntheticEvent) {
  event.preventDefault()
  event.stopPropagation()
}

export function ContactOption({
  contact,
  query,
  onToggleFavorite,
}: ContactOptionProps) {
  const t = useTranslations("inbox.contacts")
  const { name, address, logo, isFavorite } = contact
  const isNamed = name !== address

  return (
    <ComboboxPrimitive.Item
      value={address}
      className="group/contact flex w-full cursor-default items-center gap-2.5 rounded-md py-1.5 pr-1.5 pl-2 outline-hidden select-none data-highlighted:bg-accent"
    >
      <SenderAvatar person={name} logo={logo} size="sm" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="app-item truncate">
          <MatchedText text={name} query={query} />
        </span>
        {isNamed && (
          <span className="app-meta truncate text-muted-foreground">
            <MatchedText text={address} query={query} />
          </span>
        )}
      </span>
      {isFavorite && <span className="sr-only">{t("favorite")}</span>}
      <span
        aria-hidden="true"
        title={isFavorite ? t("removeFavorite") : t("addFavorite")}
        className={cn(
          "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-opacity hover:bg-background",
          !isFavorite &&
            "opacity-0 group-hover/contact:opacity-100 group-data-highlighted/contact:opacity-100 pointer-coarse:opacity-100"
        )}
        onPointerDown={stopEvent}
        onMouseDown={stopEvent}
        onMouseUp={stopEvent}
        onClick={(event) => {
          stopEvent(event)
          onToggleFavorite()
        }}
      >
        <StarIcon
          className={cn(
            "size-3.5",
            isFavorite &&
              "fill-secondary text-secondary motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-50"
          )}
        />
      </span>
    </ComboboxPrimitive.Item>
  )
}
