"use client"

import { ChevronUpIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Kbd } from "@/components/ui/kbd"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import type { ReplyMode, WorkspaceStamp } from "@/modules/inbox/@types"
import { READING_KEYS } from "@/modules/inbox/constants/reading"
import { REPLY_ICONS } from "@/modules/inbox/constants/reading-icons"
import type { ComposeReplyControls } from "@/modules/inbox/hooks/use-compose-reply"

type FoldedReplyProps = Pick<ComposeReplyControls, "draftStatus"> & {
  mode: ReplyMode
  workspace: WorkspaceStamp
  subject: string
  onResume: () => void
}

export function FoldedReply({
  mode,
  workspace,
  subject,
  draftStatus,
  onResume,
}: FoldedReplyProps) {
  const t = useTranslations("inbox.reply")
  const ModeIcon = REPLY_ICONS[mode]

  return (
    <button
      type="button"
      aria-label={t("resume", { subject })}
      aria-keyshortcuts={READING_KEYS.reply}
      className="flex h-11 w-full items-center gap-2.5 rounded-md px-4 border bg-background text-left shadow-lg outline-none hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in dark:bg-popover"
      onClick={onResume}
    >
        <WorkspaceAvatar {...workspace} className="size-6 -rotate-3" />
        <ModeIcon className="size-3.5 shrink-0" />
        <span className="app-item min-w-0 flex-1 truncate">{subject}</span>
        {draftStatus !== "idle" && (
          <span className="app-meta shrink-0 text-muted-foreground">
            {t(`draft.${draftStatus}`)}
          </span>
        )}
        <Kbd className="uppercase max-md:hidden">{READING_KEYS.reply}</Kbd>
        <ChevronUpIcon className="size-4 shrink-0 text-muted-foreground" />
    </button>
  )
}
