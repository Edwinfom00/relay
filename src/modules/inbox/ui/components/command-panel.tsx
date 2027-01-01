"use client"

import { useRef, useState } from "react"
import { Command as CommandPrimitive } from "cmdk"
import { SearchIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Spinner } from "@/components/ui/spinner"
import type {
  InboxMailbox,
  KnownContact,
  MailFolderLink,
  WorkspaceStamp,
} from "@/modules/inbox/@types"
import { SEARCH_MAX_LENGTH } from "@/modules/inbox/constants"
import { useCommandSearch } from "@/modules/inbox/hooks/use-command-search"
import { useCommandSections } from "@/modules/inbox/hooks/use-command-sections"
import { CommandHints } from "./command-hints"
import { LetterStack } from "./letter-stack"
import { SenderAvatar } from "./sender-avatar"

export type CommandPanelProps = {
  workspace: WorkspaceStamp
  mailboxes: InboxMailbox[]
  folders: MailFolderLink[]
  onRun: (action: () => void) => void
}

export function CommandPanel({
  workspace,
  mailboxes,
  folders,
  onRun,
}: CommandPanelProps) {
  const t = useTranslations("inbox.command")
  const tSearch = useTranslations("inbox.search")
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const [person, setPerson] = useState<KnownContact | null>(null)
  const [chosen, setChosen] = useState<string>()
  const { threads, people, searchString, isPending, hasFailed, retry } =
    useCommandSearch({ workspaceId: workspace.id, mailboxes, query, person })

  function changeQuery(next: string) {
    setQuery(next)
    setChosen(undefined)
    listRef.current?.scrollTo({ top: 0 })
  }

  function openPerson(next: KnownContact | null) {
    setPerson(next)
    changeQuery("")
    inputRef.current?.focus()
  }

  const sections = useCommandSections({
    query,
    person,
    people,
    threads,
    searchString,
    mailboxes,
    folders,
    onOpenPerson: openPerson,
    onNavigate: (href) => onRun(() => router.push(href)),
    onRun,
  })
  const ids = sections.flatMap(({ entries }) => entries.map(({ id }) => id))
  const selected = chosen && ids.includes(chosen) ? chosen : (ids[0] ?? "")
  const typed = query.trim()
  const isEmpty = !!(typed || person) && threads.length === 0
  const showsNothing = isEmpty && !isPending && !hasFailed && people.length === 0

  return (
    <Command
      shouldFilter={false}
      loop
      vimBindings={false}
      label={t("title")}
      value={selected}
      onValueChange={setChosen}
      className="min-h-0 rounded-none! p-0"
    >
      <div className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
        >
          {isPending ? <Spinner /> : <SearchIcon />}
        </span>
        {person && (
          <span className="app-item flex h-7 max-w-[45%] shrink-0 items-center gap-1.5 rounded-md border bg-muted/40 pr-0.5 pl-1.5 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-left-1 [&_[data-slot=avatar]]:size-4.5">
            <SenderAvatar person={person.name} logo={person.logo} size="sm" />
            <span className="truncate">{person.name}</span>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t("leavePerson", { name: person.name })}
              className="size-5 rounded-sm text-muted-foreground"
              onClick={() => openPerson(null)}
            >
              <XIcon />
            </Button>
          </span>
        )}
        <CommandPrimitive.Input
          ref={inputRef}
          autoFocus
          value={query}
          maxLength={SEARCH_MAX_LENGTH}
          placeholder={
            person
              ? t("personPlaceholder", { name: person.name })
              : t("placeholder")
          }
          className="app-body h-full min-w-0 flex-1 bg-transparent text-base! outline-none placeholder:text-muted-foreground md:text-[0.9375rem]!"
          onValueChange={changeQuery}
          onKeyDown={(event) => {
            if (event.key !== "Backspace" || query || !person) return
            event.preventDefault()
            openPerson(null)
          }}
        />
      </div>
      <CommandList
        ref={listRef}
        aria-busy={isPending}
        className="max-h-none min-h-0 flex-1 scroll-py-2 p-2"
      >
        {showsNothing && (
          <div
            role="status"
            className="flex flex-col items-center gap-6 px-6 pt-10 pb-8 text-center"
          >
            <LetterStack />
            <div className="flex flex-col gap-1">
              <p className="app-heading text-balance">
                {typed
                  ? t("emptyTitle", { query: typed })
                  : t("noMailFrom", { name: person?.name ?? "" })}
              </p>
              <p className="app-body text-balance text-muted-foreground">
                {t("emptyDescription")}
              </p>
            </div>
          </div>
        )}
        {hasFailed && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-md border px-3 py-2.5"
          >
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="app-item">{tSearch("failedTitle")}</p>
              <p className="app-meta text-muted-foreground">
                {tSearch("failedDescription")}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-md"
              onClick={retry}
            >
              {tSearch("retry")}
            </Button>
          </div>
        )}
        {sections.map(({ id, heading, entries }) => (
          <CommandGroup
            key={id}
            heading={heading}
            className="p-0 pb-2 **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:pt-2"
          >
            {entries.map((entry) => (
              <CommandItem
                key={entry.id}
                value={entry.id}
                onSelect={entry.onSelect}
                className="px-2.5 py-0 in-data-[slot=dialog-content]:rounded-md! [&>svg:last-child]:hidden"
              >
                {entry.content}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        {isPending && threads.length === 0 && (
          <p
            role="status"
            className="app-meta px-2.5 py-2 text-muted-foreground"
          >
            {t("searching")}
          </p>
        )}
      </CommandList>
      <CommandHints canGoBack={!!person && !query} />
    </Command>
  )
}
