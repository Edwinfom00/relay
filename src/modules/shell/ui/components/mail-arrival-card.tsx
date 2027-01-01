import { XIcon } from "lucide-react"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import { Button } from "@/components/ui/button"
import type { MailArrival } from "@/lib/mail-arrival"
import type { ShellWorkspace } from "@/modules/shell/@types"

type MailArrivalCardProps = {
  arrival: MailArrival
  workspace?: ShellWorkspace
  labels: { now: string; close: string }
  onOpen: () => void
  onClose: () => void
}

export function MailArrivalCard({
  arrival,
  workspace,
  labels,
  onOpen,
  onClose,
}: MailArrivalCardProps) {
  const { provider, address, title, subject, snippet } = arrival

  return (
    <article className="group/arrival relative flex w-(--width) max-w-full gap-3 rounded-md border bg-popover p-3.5 text-popover-foreground shadow-lg transition-colors hover:bg-accent">
      {workspace && (
        <span className="mt-0.5 shrink-0 -rotate-3 transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] group-hover/arrival:rotate-3 motion-reduce:transition-none">
          <span className="block motion-safe:animate-stamp-press">
            <WorkspaceAvatar
              name={workspace.name}
              logo={workspace.logo}
              className="size-11"
            />
          </span>
        </span>
      )}
      <button
        type="button"
        className="flex min-w-0 flex-1 flex-col text-left outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
        onClick={onOpen}
      >
        <span className="app-meta flex w-full min-w-0 items-center gap-1.5 pr-7 text-muted-foreground">
          <MailProviderIcon provider={provider} className="size-3.5 shrink-0" />
          <span className="truncate">{address}</span>
          <span className="shrink-0">· {labels.now}</span>
        </span>
        <span className="app-body mt-1 w-full truncate font-semibold">
          {title}
        </span>
        <span className="app-body w-full truncate">{subject}</span>
        {snippet && (
          <span className="app-meta mt-0.5 w-full truncate text-muted-foreground">
            {snippet}
          </span>
        )}
      </button>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={labels.close}
        className="absolute top-2.5 right-2.5 z-10 rounded-md text-muted-foreground"
        onClick={onClose}
      >
        <XIcon />
      </Button>
    </article>
  )
}
