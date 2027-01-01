import { ChevronRightIcon } from "lucide-react"
import type { KnownContact } from "@/modules/inbox/@types"
import { MatchedText } from "./matched-text"
import { SenderAvatar } from "./sender-avatar"

type CommandPersonProps = {
  contact: KnownContact
  query: string
}

export function CommandPerson({ contact, query }: CommandPersonProps) {
  const { name, address, logo } = contact

  return (
    <span className="flex h-9 min-w-0 flex-1 items-center gap-3">
      <SenderAvatar person={name} logo={logo} size="sm" />
      <span className="app-item min-w-0 truncate">
        <MatchedText text={name} query={query} />
      </span>
      {name !== address && (
        <span className="app-meta min-w-0 truncate text-muted-foreground">
          <MatchedText text={address} query={query} />
        </span>
      )}
      <ChevronRightIcon
        aria-hidden="true"
        className="ml-auto size-3.5! text-muted-foreground transition-transform duration-200 group-data-selected/command-item:translate-x-0.5 motion-reduce:transition-none"
      />
    </span>
  )
}
