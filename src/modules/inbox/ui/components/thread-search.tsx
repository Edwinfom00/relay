"use client"

import { useRef } from "react"
import { SearchIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { useShortcuts } from "@/hooks/use-shortcuts"
import { SEARCH_MAX_LENGTH } from "@/modules/inbox/constants"
import { LIST_SEARCH_KEY } from "@/modules/inbox/constants/command"

type ThreadSearchProps = {
  value: string
  isPending: boolean
  onChange: (value: string) => void
  onSubmit: () => void
}

export function ThreadSearch({
  value,
  isPending,
  onChange,
  onSubmit,
}: ThreadSearchProps) {
  const t = useTranslations("inbox.search")
  const inputRef = useRef<HTMLInputElement>(null)
  useShortcuts({ [LIST_SEARCH_KEY]: () => inputRef.current?.select() })

  return (
    <InputGroup role="search" className="h-10 rounded-md">
      <InputGroupAddon className="pl-3">
        {isPending ? <Spinner /> : <SearchIcon />}
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        value={value}
        maxLength={SEARCH_MAX_LENGTH}
        placeholder={t("placeholder")}
        aria-label={t("label")}
        aria-keyshortcuts={LIST_SEARCH_KEY}
        autoComplete="off"
        spellCheck={false}
        className="app-body"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            onSubmit()
          }
        }}
      />
      <InputGroupAddon align="inline-end">
        {value ? (
          <InputGroupButton
            size="icon-xs"
            aria-label={t("clear")}
            className="rounded-sm"
            onClick={() => {
              onChange("")
              inputRef.current?.focus()
            }}
          >
            <XIcon />
          </InputGroupButton>
        ) : (
          <Kbd className="max-md:hidden">{LIST_SEARCH_KEY}</Kbd>
        )}
      </InputGroupAddon>
    </InputGroup>
  )
}
