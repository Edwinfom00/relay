"use client"

import { useEffect, useRef } from "react"
import { useFormatter, useTranslations } from "next-intl"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import type { InboxMailbox, ThreadItem } from "@/modules/inbox/@types"
import {
  ROW_ENTRANCE_ROWS_MAX,
  ROW_ENTRANCE_STEP_MS,
} from "@/modules/inbox/constants"
import { MailboxTag } from "./mailbox-tag"
import { SenderAvatar } from "./sender-avatar"
import { ThreadMarks } from "./thread-marks"

type ThreadRowProps = {
  thread: ThreadItem
  taggedMailboxes?: InboxMailbox[]
  order: number
  hasEntrance: boolean
  isOpen: boolean
  isSelecting: boolean
  isSelected: boolean
  onOpen: () => void
  onToggle: () => void
}

const ROW_CLASS_NAME =
  "flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2.5 py-2.5 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"

export function ThreadRow({
  thread,
  taggedMailboxes = [],
  order,
  hasEntrance,
  isOpen,
  isSelecting,
  isSelected,
  onOpen,
  onToggle,
}: ThreadRowProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const { title, subject, snippet, messageCount, isUnread } = thread
  const mailbox = taggedMailboxes.find(({ id }) => id === thread.mailboxId)
  const rowRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    if (isOpen) rowRef.current?.scrollIntoView({ block: "nearest" })
  }, [isOpen])

  const summary = (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="flex items-baseline gap-2">
        <span
          suppressHydrationWarning
          className={cn(
            "app-body min-w-0 truncate",
            isUnread ? "font-semibold" : "font-medium"
          )}
        >
          {title}
        </span>
        {messageCount > 1 && (
          <span className="app-meta shrink-0 text-muted-foreground tabular-nums">
            <span aria-hidden="true">[{format.number(messageCount)}]</span>
            <span className="sr-only">
              {t("messages", { count: messageCount })}
            </span>
          </span>
        )}
        {isUnread && <span className="sr-only">{t("unread")}</span>}
        <time
          dateTime={thread.receivedAt}
          className="app-meta ml-auto shrink-0 text-muted-foreground tabular-nums"
        >
          {thread.receivedLabel}
        </time>
      </span>
      <span className="flex items-center gap-2">
        <span className="app-body min-w-0 flex-1 truncate text-muted-foreground">
          <span
            suppressHydrationWarning
            className={cn(isUnread && "text-foreground")}
          >
            {subject}
          </span>
          {thread.problem && (
            <span className="text-destructive"> {thread.problem}</span>
          )}
          {snippet && !thread.problem && (
            <span suppressHydrationWarning className="opacity-75">
              {" "}
              {snippet}
            </span>
          )}
        </span>
        <ThreadMarks thread={thread} />
        {mailbox && <MailboxTag mailbox={mailbox} mailboxes={taggedMailboxes} />}
      </span>
    </span>
  )

  return (
    <li
      ref={rowRef}
      className={cn(
        "scroll-my-12",
        hasEntrance &&
          "motion-safe:animate-in motion-safe:duration-400 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
      )}
      style={
        hasEntrance
          ? {
              animationDelay: `${Math.min(order, ROW_ENTRANCE_ROWS_MAX) * ROW_ENTRANCE_STEP_MS}ms`,
            }
          : undefined
      }
    >
      {isSelecting ? (
        <label className={cn(ROW_CLASS_NAME, isSelected && "bg-muted")}>
          <span className="flex size-10 shrink-0 items-center justify-center motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-75">
            <Checkbox
              checked={isSelected}
              onCheckedChange={onToggle}
              className="size-4.5"
            />
          </span>
          {summary}
        </label>
      ) : (
        <button
          type="button"
          aria-current={isOpen ? "true" : undefined}
          className={cn(ROW_CLASS_NAME, isOpen && "bg-muted hover:bg-muted")}
          onClick={onOpen}
        >
          <SenderAvatar
            person={thread.person}
            logo={thread.logo}
            isUnread={isUnread}
          />
          {summary}
        </button>
      )}
    </li>
  )
}
