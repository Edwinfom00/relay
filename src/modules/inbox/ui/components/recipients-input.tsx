"use client"

import { useRef, useState } from "react"
import { useTranslations } from "next-intl"
import {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxList,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Kbd } from "@/components/ui/kbd"
import type { KnownContact, MailContact } from "@/modules/inbox/@types"
import {
  FAVORITE_KEY,
  FAVORITE_KEY_CODE,
} from "@/modules/inbox/constants/composing"
import {
  useContactBook,
  useContactSuggestions,
} from "@/modules/inbox/hooks/use-contact-book"
import { ContactOption } from "./contact-option"
import { RecipientChip } from "./recipient-chip"

type RecipientsInputProps = {
  id: string
  label: string
  workspaceId: string
  addresses: string[]
  contacts?: Map<string, MailContact>
  isInvalid: boolean
  onChange: (addresses: string[]) => void
  children?: React.ReactNode
}

const SEPARATORS = /[\s,;<>]+/

const PASTED_ADDRESSES = /[^\s,;<>"]+@[^\s,;<>"]+/g

const COMMIT_KEYS = ["Enter", ",", ";"]

export function RecipientsInput({
  id,
  label,
  workspaceId,
  addresses,
  contacts,
  isInvalid,
  onChange,
  children,
}: RecipientsInputProps) {
  const t = useTranslations("inbox.contacts")
  const anchorRef = useComboboxAnchor()
  const highlightedRef = useRef<string>(undefined)
  const [draft, setDraft] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const book = useContactBook(workspaceId)
  const { favorites, others } = useContactSuggestions(book, {
    query: draft,
    excluded: addresses,
  })
  const suggestions = [...favorites, ...others]
  const offered = suggestions.map(({ address }) => address)
  const isListed = isOpen && suggestions.length > 0
  const groups = [
    { name: t("favorites"), members: favorites },
    { name: draft.trim() ? undefined : t("recent"), members: others },
  ].filter(({ members }) => members.length > 0)

  function add(added: string[]) {
    setDraft("")
    setIsOpen(false)
    if (added.length > 0) onChange([...new Set([...addresses, ...added])])
  }

  function commit(text: string) {
    add(
      text
        .split(SEPARATORS)
        .map((address) => address.trim().toLowerCase())
        .filter(Boolean)
    )
  }

  function commitBest() {
    const highlighted = isListed ? highlightedRef.current : undefined
    if (highlighted) add([highlighted])
    else commit(draft)
  }

  function changeListVisibility(isVisible: boolean) {
    setIsOpen(isVisible)
    if (isVisible) return
    highlightedRef.current = undefined
    book.regroup()
  }

  function toggleHighlighted() {
    const contact = suggestions.find(
      ({ address }) => address === highlightedRef.current
    )
    if (contact) void book.toggleFavorite(contact)
  }

  function renderOption(contact: KnownContact) {
    return (
      <ContactOption
        key={contact.address}
        contact={contact}
        query={draft}
        onToggleFavorite={() => void book.toggleFavorite(contact)}
      />
    )
  }

  return (
    <div className="flex items-start gap-2">
      <label
        htmlFor={id}
        className="app-body w-7 shrink-0 py-1 text-muted-foreground"
      >
        {label}
      </label>
      <Combobox
        multiple
        autoHighlight
        items={offered}
        filteredItems={offered}
        filter={null}
        value={addresses}
        inputValue={draft}
        open={isListed}
        onOpenChange={changeListVisibility}
        onValueChange={(next) => {
          setDraft("")
          onChange(next)
        }}
        onInputValueChange={(text, { reason }) => {
          if (reason === "input-change") setDraft(text)
        }}
        onItemHighlighted={(address) => {
          highlightedRef.current = address
        }}
      >
        <ComboboxChips
          ref={anchorRef}
          className="min-h-7.5 min-w-0 flex-1 gap-1.5 rounded-none border-0 p-0 focus-within:ring-0 has-aria-invalid:ring-0 has-data-[slot=combobox-chip]:px-0 dark:bg-transparent dark:has-aria-invalid:ring-0"
        >
          {addresses.map((address) => (
            <RecipientChip
              key={address}
              address={address}
              contact={contacts?.get(address) ?? book.findContact(address)}
              onRemove={() =>
                onChange(addresses.filter((kept) => kept !== address))
              }
            />
          ))}
          <ComboboxChipsInput
            id={id}
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={isInvalid}
            className="app-body h-7.5 min-w-12 bg-transparent"
            onBlur={() => commit(draft)}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text")
              const found = pasted.match(PASTED_ADDRESSES)
              if (!found) return
              event.preventDefault()
              commit(found.join(" "))
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.altKey && event.code === FAVORITE_KEY_CODE) {
                event.preventDefault()
                toggleHighlighted()
                return
              }
              if (event.ctrlKey || event.metaKey || event.altKey) return
              if (event.key === "Escape") {
                event.preventBaseUIHandler()
                if (!isListed) return
                event.preventDefault()
                event.stopPropagation()
                changeListVisibility(false)
              }
              if (COMMIT_KEYS.includes(event.key)) {
                event.preventBaseUIHandler()
                event.preventDefault()
                commitBest()
              }
              if (event.key === "Tab" && draft.trim()) commitBest()
            }}
          />
        </ComboboxChips>
        <ComboboxContent
          anchor={anchorRef}
          className="w-96 min-w-0 max-w-(--available-width) rounded-md data-[chips=true]:min-w-0"
        >
          <ComboboxList>
            {groups.map(({ name, members }) => (
              <div key={name ?? "matches"}>
                {name && (
                  <p
                    aria-hidden="true"
                    className="app-label px-2 pt-1.5 pb-1 text-muted-foreground"
                  >
                    {name}
                  </p>
                )}
                {members.map(renderOption)}
              </div>
            ))}
          </ComboboxList>
          <p className="app-meta flex items-center gap-3 border-t px-3 py-2 text-muted-foreground pointer-coarse:hidden">
            <span className="flex items-center gap-1.5">
              <Kbd>↵</Kbd>
              {t("add")}
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>Alt {FAVORITE_KEY}</Kbd>
              {t("favorite")}
            </span>
          </p>
        </ComboboxContent>
      </Combobox>
      {children}
    </div>
  )
}
