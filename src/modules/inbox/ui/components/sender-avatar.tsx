import { UserRoundIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type SenderAvatarProps = {
  person: string
  isUnread?: boolean
}

const TONES = [
  "bg-muted text-foreground",
  "bg-secondary text-secondary-foreground",
  "bg-primary text-primary-foreground",
  "bg-showcase text-secondary-foreground",
]

const WORD_START = /[\p{L}\p{N}]/u

function initialsOf(person: string) {
  return person
    .split("@")[0]
    .split(/[\s._-]+/)
    .flatMap((word) => word.match(WORD_START) ?? [])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function toneOf(person: string) {
  const sum = Array.from(person.toLowerCase()).reduce(
    (total, letter) => total * 31 + (letter.codePointAt(0) ?? 0) >>> 0,
    0
  )
  return TONES[sum % TONES.length]
}

export function SenderAvatar({ person, isUnread = false }: SenderAvatarProps) {
  const initials = initialsOf(person)

  return (
    <span aria-hidden="true" className="relative flex shrink-0">
      <Avatar size="lg">
        <AvatarFallback className={cn("app-item", toneOf(person))}>
          {initials || <UserRoundIcon className="size-4" />}
        </AvatarFallback>
      </Avatar>
      {isUnread && (
        <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-secondary ring-2 ring-background dark:md:ring-card" />
      )}
    </span>
  )
}
