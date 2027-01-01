"use client"

import { PenLineIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import { Spinner } from "@/components/ui/spinner"
import type { WorkspaceStamp } from "@/modules/inbox/@types"
import type { ComposeMailControls } from "@/modules/inbox/hooks/use-compose-mail"

type FoldedMailProps = Pick<
  ComposeMailControls,
  "values" | "draftStatus" | "isPending"
> & {
  workspace: WorkspaceStamp
  onResume: () => void
  onClose: () => void
}

export function FoldedMail({
  values,
  draftStatus,
  isPending,
  workspace,
  onResume,
  onClose,
}: FoldedMailProps) {
  const t = useTranslations("inbox")
  const title = values.subject.trim() || values.to[0] || t("compose.title")

  return (
    <li
      data-folded-mail=""
      className="flex h-10 w-72 min-w-44 shrink items-center rounded-md border bg-background pr-1 shadow-sm transition-colors focus-within:border-foreground/30 hover:border-foreground/30 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-4 dark:bg-popover"
    >
      <button
        type="button"
        aria-label={t("compose.resume", { subject: title })}
        className="flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-md pl-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        onClick={onResume}
      >
        <WorkspaceAvatar
          name={workspace.name}
          logo={workspace.logo}
          className="size-6 -rotate-3"
        />
        {isPending ? (
          <Spinner className="size-3.5 shrink-0" />
        ) : (
          <PenLineIcon aria-hidden="true" className="size-3.5 shrink-0" />
        )}
        <span className="app-item min-w-0 flex-1 truncate">{title}</span>
        {draftStatus !== "idle" && (
          <span className="app-meta shrink-0 truncate text-muted-foreground max-sm:hidden">
            {t(`reply.draft.${draftStatus}`)}
          </span>
        )}
      </button>
      {!isPending && (
        <button
          type="button"
          aria-label={t("compose.keep")}
          title={t("compose.keep")}
          className="ml-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          onClick={onClose}
        >
          <XIcon aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </li>
  )
}
