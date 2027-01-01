"use client"

import { useTranslations } from "next-intl"
import { Spinner } from "@/components/ui/spinner"
import { PREVIEWED_THREADS_MAX } from "@/modules/inbox/constants/command"
import type { FolderPreview as FolderPreviewState } from "@/modules/inbox/hooks/use-folder-preview"
import { SenderAvatar } from "./sender-avatar"

type FolderPreviewProps = {
  preview: FolderPreviewState
}

export function FolderPreview({ preview }: FolderPreviewProps) {
  const t = useTranslations("inbox.folderForm.preview")
  const { hasRules, isPending, hasFailed, threads, hasMore } = preview

  function summary() {
    if (!hasRules) return t("idle")
    if (isPending) return t("searching")
    if (hasFailed) return t("failed")
    if (threads.length === 0) return t("empty")
    return hasMore
      ? t("foundMore", { count: threads.length })
      : t("found", { count: threads.length })
  }

  return (
    <div className="flex flex-col gap-2 rounded-md bg-muted/50 px-3 py-2.5">
      <p
        role="status"
        className="app-meta flex items-center gap-2 text-muted-foreground"
      >
        {isPending && <Spinner className="size-3.5" />}
        {summary()}
      </p>
      {threads.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {threads.slice(0, PREVIEWED_THREADS_MAX).map((thread) => (
            <li
              key={thread.id}
              className="flex min-w-0 items-center gap-2 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
            >
              <SenderAvatar
                person={thread.person}
                logo={thread.logo}
                size="sm"
              />
              <span className="app-item max-w-[40%] shrink-0 truncate">
                {thread.title}
              </span>
              <span className="app-meta min-w-0 truncate text-muted-foreground">
                {thread.subject}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
