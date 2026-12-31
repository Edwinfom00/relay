"use client"

import { useState } from "react"
import { XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { z } from "zod"
import { cn } from "@/lib/utils"

type RecipientsInputProps = {
  id: string
  label: string
  addresses: string[]
  names: Map<string, string>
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
  names,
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
    <div className="flex items-start gap-2 px-4 py-1.5">
      <label
        htmlFor={id}
        className="app-body w-8 shrink-0 py-0.5 text-muted-foreground"
      >
        {label}
      </label>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        {addresses.map((address) => (
          <span
            key={address}
            title={address}
            className={cn(
              "app-item flex h-6 max-w-full min-w-0 items-center gap-1 rounded-md bg-muted pr-1 pl-2",
              !z.email().safeParse(address).success &&
                "bg-destructive/10 text-destructive"
            )}
          >
            <span className="truncate">{names.get(address) ?? address}</span>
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
          className="app-body h-6 min-w-32 flex-1 bg-transparent outline-none"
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
