import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import type { WorkspaceStamp } from "@/modules/inbox/@types"

type ReplyStampProps = {
  workspace: WorkspaceStamp
  isReady: boolean
}

export function ReplyStamp({ workspace, isReady }: ReplyStampProps) {
  return (
    <span
      aria-hidden="true"
      className="relative size-16 shrink-0 -rotate-3 rounded-sm border border-dashed border-foreground/25 @max-sm:size-12"
    >
      {isReady ? (
        <span className="absolute -inset-px motion-safe:animate-stamp-press">
          <WorkspaceAvatar {...workspace} className="size-full" />
        </span>
      ) : (
        <WorkspaceAvatar
          {...workspace}
          className="size-full opacity-25 grayscale"
        />
      )}
    </span>
  )
}
