"use client"

import { useState } from "react"
import { PaperclipIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ReplyMode } from "@/modules/inbox/@types"
import type { ConversationEntry } from "@/modules/inbox/hooks/use-conversation"
import { FileList } from "./file-list"
import { MailBody } from "./mail-body"
import { MailDetails } from "./mail-details"
import { MailMenu } from "./mail-menu"
import { ReplyActions } from "./reply-actions"
import { SenderAvatar } from "./sender-avatar"

type MailMessageProps = {
  entry: ConversationEntry
  isFirst: boolean
  showsSubject: boolean
  showsActions: boolean
  onOpenChange: (opens: boolean) => void
  onReply: (mode: ReplyMode) => void
}

export function MailMessage({
  entry,
  isFirst,
  showsSubject,
  showsActions,
  onOpenChange,
  onReply,
}: MailMessageProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const [showsPlainText, setShowsPlainText] = useState(false)
  const { mail, content, files, isOpen } = entry
  const { sender } = mail
  const names = [...mail.to, ...mail.cc].map(({ name, isOwn }) =>
    isOwn ? t("reading.you") : name
  )
  const recipients =
    names.length > 0
      ? t("to", { names: format.list(names) })
      : t("noRecipient")

  return (
    <article aria-label={mail.subject} className="flex flex-col px-5">
      <header className="relative flex items-start gap-3 py-4">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={t(isOpen ? "reading.collapse" : "reading.expand", {
            name: sender.name,
          })}
          className="absolute inset-0 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
          onClick={() => onOpenChange(!isOpen)}
        />
        <SenderAvatar
          person={sender.name}
          logo={sender.logo}
          isUnread={mail.isUnread}
        />
        <div className="pointer-events-none relative flex min-w-0 flex-1 flex-col">
          <div className="flex items-baseline gap-2">
            <h3
              className={cn(
                "app-body min-w-0 truncate",
                mail.isUnread ? "font-semibold" : "font-medium"
              )}
            >
              {sender.isOwn ? t("reading.you") : sender.name}
            </h3>
            {mail.isDraft && (
              <Badge variant="outline" className="app-meta rounded-md">
                {t("reading.draft")}
              </Badge>
            )}
            {mail.isUnread && <span className="sr-only">{t("unread")}</span>}
            <span className="ml-auto flex shrink-0 items-center gap-1.5 text-muted-foreground">
              {!isOpen && files.length > 0 && (
                <PaperclipIcon
                  aria-label={t("marks.attachments")}
                  className="size-3.5"
                />
              )}
              <time
                dateTime={mail.receivedAt}
                title={mail.receivedTitle}
                className="app-meta tabular-nums"
              >
                {mail.receivedLabel}
              </time>
            </span>
          </div>
          {isOpen ? (
            <div className="pointer-events-auto -ml-2 flex max-w-full">
              <MailDetails mail={mail} recipients={recipients} />
            </div>
          ) : (
            <p className="app-body truncate text-muted-foreground">
              {showsSubject && (
                <span className="text-foreground">{mail.subject} </span>
              )}
              {mail.snippet}
            </p>
          )}
        </div>
        {isOpen && content && (
          <div className="relative -my-1 -mr-1.5">
            <MailMenu
              content={content}
              showsPlainText={showsPlainText}
              onTogglePlainText={() => setShowsPlainText(!showsPlainText)}
            />
          </div>
        )}
      </header>
      {isOpen && (
        <div className="flex flex-col gap-4 pb-5">
          {showsSubject && (
            <p className="app-heading wrap-anywhere">{mail.subject}</p>
          )}
          <MailBody
            entry={entry}
            isFirst={isFirst}
            showsPlainText={showsPlainText}
          />
          {files.length > 0 && (
            <FileList files={files} label={t("marks.attachments")} />
          )}
          {showsActions && <ReplyActions onReply={onReply} />}
        </div>
      )}
    </article>
  )
}
