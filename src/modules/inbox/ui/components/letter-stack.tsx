import { RelayMark } from "@/components/shared/relay-mark"
import type { SenderLogo } from "@/modules/inbox/@types"
import { SenderAvatar } from "./sender-avatar"

type LetterStackProps = {
  person?: string
  logo?: SenderLogo
}

const SHEET_CLASS_NAME =
  "absolute inset-0 rounded-md border bg-background transition-transform dark:bg-popover"

export function LetterStack({ person, logo }: LetterStackProps) {
  return (
    <div aria-hidden="true" className="relative h-32 w-52">
      <span className={`${SHEET_CLASS_NAME} translate-y-1 rotate-6`} />
      <span className={`${SHEET_CLASS_NAME} -translate-x-1 -rotate-4`} />
      <div
        key={person}
        className="absolute inset-0 flex flex-col justify-between rounded-md border bg-background p-4 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-4 dark:bg-popover"
      >
        <div className="flex items-start justify-between">
          {person === undefined ? (
            <span className="size-10 rounded-full bg-muted" />
          ) : (
            <SenderAvatar person={person} logo={logo} />
          )}
          <span className="stamp-edge flex size-9 items-center justify-center bg-secondary text-secondary-foreground [&>svg]:size-4">
            <RelayMark />
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="h-1.5 w-full rounded-full bg-muted" />
          <span className="h-1.5 w-4/5 rounded-full bg-muted" />
          <span className="h-1.5 w-1/2 rounded-full bg-muted" />
        </div>
      </div>
    </div>
  )
}
