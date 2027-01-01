"use client"

import { useTranslations } from "next-intl"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useShortcuts } from "@/hooks/use-shortcuts"
import type { ThreadItem } from "@/modules/inbox/@types"
import { READING_KEYS } from "@/modules/inbox/constants/reading"
import { useConversation } from "@/modules/inbox/hooks/use-conversation"
import { useMarkRead } from "@/modules/inbox/hooks/use-mark-read"
import { useReplyNeed } from "@/modules/inbox/hooks/use-reply-need"
import { ConversationActions } from "./conversation-actions"
import { ConversationHeading } from "./conversation-heading"
import { MailMessage } from "./mail-message"
import { ReplyNotice } from "./reply-notice"
import { ReplyZone } from "./reply-zone"
import { SnoozeNotice } from "./snooze-notice"

type ConversationViewProps = {
  thread: ThreadItem
  navigation: React.ReactNode
  onClose: () => void
}

const LOADING_MAILS = [0, 1]

export function ConversationView({
  thread,
  navigation,
  onClose,
}: ConversationViewProps) {
  const t = useTranslations("inbox")
  const state = useConversation(thread)
  const { conversation, mails, hasFailed, retry, newest, activeReplyId } = state
  const replyNeed = useReplyNeed([thread])
  const isAnswered = !!newest?.sender.isOwn
  const isBundle = thread.bundled.length > 0
  useMarkRead(mails, isBundle)
  const pinnedId = activeReplyId ?? newest?.id
  const canStart = !!newest && !activeReplyId
  useShortcuts({
    [READING_KEYS.reply]: activeReplyId
      ? state.resumeReply
      : newest && (() => state.startReply(newest.id, "reply")),
    [READING_KEYS.replyAll]: canStart
      ? () => state.startReply(newest.id, "replyAll")
      : undefined,
    [READING_KEYS.forward]: canStart
      ? () => state.startReply(newest.id, "forward")
      : undefined,
    [READING_KEYS.toggleAll]: () =>
      state.setEveryOpen(!mails.every((entry) => entry.isOpen)),
  })
  const files = mails.flatMap((entry) => entry.files)

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3">
        {navigation}
        <ConversationActions
          thread={thread}
          state={state}
          onSnoozed={onClose}
          onReplyNeeded={
            thread.isInInbox && newest && !isAnswered && !replyNeed.isNeeded
              ? () => replyNeed.decide(true)
              : undefined
          }
        />
      </header>
      <SnoozeNotice thread={thread} onWoken={onClose} />
      {replyNeed.isNeeded && !isAnswered && (
        <ReplyNotice
          reply={thread.reply}
          isPending={replyNeed.isPending}
          onSettle={() => replyNeed.decide(false)}
        />
      )}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <ConversationHeading
          thread={thread}
          conversation={conversation}
          files={conversation ? files : []}
          isLoading={!conversation && !hasFailed}
        />
        {hasFailed && (
          <div
            role="alert"
            className="flex flex-1 flex-col items-center justify-center gap-3 border-t p-6 text-center"
          >
            <p className="app-heading">{t("reading.failedTitle")}</p>
            <p className="app-body text-muted-foreground">
              {t("search.failedDescription")}
            </p>
            <Button variant="outline" className="rounded-md" onClick={retry}>
              {t("search.retry")}
            </Button>
          </div>
        )}
        {!conversation && !hasFailed && (
          <div role="status" className="flex flex-col divide-y border-t">
            <span className="sr-only">{t("reading.loading")}</span>
            {LOADING_MAILS.map((row) => (
              <div key={row} className="flex gap-3 px-5 py-4">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-2.5 pt-1">
                  <Skeleton className="h-3.5 w-1/4 rounded-md" />
                  <Skeleton className="h-3 w-1/3 rounded-md" />
                  <Skeleton className="mt-3 h-3.5 w-11/12 rounded-md" />
                  <Skeleton className="h-3.5 w-3/5 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        )}
        {conversation && (
          <div className="flex flex-col divide-y border-t">
            {mails.map((entry, index) => (
              <MailMessage
                key={entry.mail.id}
                entry={entry}
                isFirst={isBundle || index === 0}
                showsSubject={isBundle}
                showsActions={entry.mail.id !== pinnedId}
                onOpenChange={(opens) => state.setOpen(entry.mail.id, opens)}
                onReply={(mode) => state.startReply(entry.mail.id, mode)}
              />
            ))}
          </div>
        )}
        {isBundle && conversation && mails.length < thread.messageCount && (
          <p className="app-meta border-t p-5 text-center text-balance text-muted-foreground">
            {t("reading.bundleLimit", { count: mails.length })}
          </p>
        )}
        {conversation && (
          <ErrorBoundary
            fallback={
              <p
                role="alert"
                className="app-body sticky bottom-0 mt-auto border-t bg-background p-4 text-center text-muted-foreground dark:md:bg-card"
              >
                {t("reply.failed")}
              </p>
            }
          >
            <ReplyZone state={state} conversation={conversation} />
          </ErrorBoundary>
        )}
      </div>
    </>
  )
}
