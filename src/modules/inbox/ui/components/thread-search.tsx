"use client"

import { SearchIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { SEARCH_MAX_LENGTH } from "@/modules/inbox/constants"
import { useSearchShortcut } from "@/modules/inbox/hooks/use-search-shortcut"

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
  const inputRef = useSearchShortcut()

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
        aria-keyshortcuts="Control+K Meta+K"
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
          <KbdGroup className="max-md:hidden">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        )}
      </InputGroupAddon>
    </InputGroup>
  )
}
