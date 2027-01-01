import { Kbd } from "@/components/ui/kbd"
import { MatchedText } from "./matched-text"

type CommandLineProps = {
  icon: React.ReactNode
  label: string
  detail?: string
  shortcut?: string
  query: string
}

export function CommandLine({
  icon,
  label,
  detail,
  shortcut,
  query,
}: CommandLineProps) {
  return (
    <span className="flex h-9 min-w-0 flex-1 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-6 shrink-0 items-center justify-center text-muted-foreground transition-colors group-data-selected/command-item:text-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <span className="app-item min-w-0 truncate">
        <MatchedText text={label} query={query} />
      </span>
      {detail && (
        <span className="app-meta min-w-0 truncate text-muted-foreground">
          {detail}
        </span>
      )}
      {shortcut && (
        <Kbd className="ml-auto group-data-selected/command-item:bg-background max-md:hidden">
          {shortcut}
        </Kbd>
      )}
    </span>
  )
}
