"use client"

import { useState } from "react"
import { XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { z } from "zod"
import { cn } from "@/lib/utils"
import type { MailContact } from "@/modules/inbox/@types"
import { SenderAvatar } from "./sender-avatar"

type RecipientsInputProps = {
  id: string
  label: string
  addresses: string[]
  contacts: Map<string, MailContact>
  isInvalid: boolean
  onChange: (addresses: string[]) => void
  children?: React.ReactNode
}

const SEPARATORS = /[\s,;<>]+/

const COMMIT_KEYS = ["Enter", ",", ";"]

export function RecipientsInput({
  id,
  label,
  addresses,
  contacts,
  isInvalid,
  onChange,
  children,
}: RecipientsInputProps) {
  const t = useTranslations("inbox.reply")
  const [draft, setDraft] = useState("")

  function commit(text: string) {
    const added = text
      .split(SEPARATORS)
      .map((address) => address.trim().toLowerCase())
      .filter(Boolean)
    setDraft("")
    if (added.length > 0) onChange([...new Set([...addresses, ...added])])
  }

  return (
    <div className="flex items-start gap-2">
      <label
        htmlFor={id}
        className="app-body w-7 shrink-0 py-1 text-muted-foreground"
      >
        {label}
      </label>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        {addresses.map((address) => (
          <span
            key={address}
            title={address}
            className={cn(
              "app-item flex h-7.5 max-w-full min-w-0 items-center gap-1.5 rounded-md border bg-background pr-1.5 pl-1 dark:bg-popover",
              !z.email().safeParse(address).success &&
                "border-destructive/40 pl-2 text-destructive"
            )}
          >
            {z.email().safeParse(address).success && (
              <SenderAvatar
                person={contacts.get(address)?.name ?? address}
                logo={contacts.get(address)?.logo}
                size="sm"
              />
            )}
            <span className="truncate">
              {contacts.get(address)?.name ?? address}
            </span>
            <button
              type="button"
              aria-label={t("removeRecipient", { address })}
              className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() =>
                onChange(addresses.filter((kept) => kept !== address))
              }
            >
              <XIcon aria-hidden="true" className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          inputMode="email"
          autoComplete="off"
          aria-invalid={isInvalid}
          className="app-body h-7.5 min-w-12 flex-1 bg-transparent outline-none"
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => commit(draft)}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text")
            if (!pasted.includes("@")) return
            event.preventDefault()
            commit(
              (pasted.match(/[^\s,;<>"]+@[^\s,;<>"]+/g) ?? [pasted]).join(" ")
            )
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (
              COMMIT_KEYS.includes(event.key) &&
              !event.ctrlKey &&
              !event.metaKey
            ) {
              event.preventDefault()
              commit(draft)
            }
            if (event.key === "Backspace" && draft === "") {
              onChange(addresses.slice(0, -1))
            }
          }}
        />
      </div>
      {children}
    </div>
  )
}
