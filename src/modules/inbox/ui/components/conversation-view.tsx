"use client"

import { CalendarIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useShortcuts } from "@/hooks/use-shortcuts"
import type { ThreadItem } from "@/modules/inbox/@types"
import { READING_KEYS } from "@/modules/inbox/constants/reading"
import { useConversation } from "@/modules/inbox/hooks/use-conversation"
import { CategoryMenu } from "./category-menu"
import { ConversationActions } from "./conversation-actions"
import { ConversationFiles } from "./conversation-files"
import { MailMessage } from "./mail-message"
import { PeopleList } from "./people-list"
import { ReplyZone } from "./reply-zone"

type ConversationViewProps = {
  thread: ThreadItem
  navigation: React.ReactNode
}

const LOADING_MAILS = [0, 1]

export function ConversationView({
  thread,
  navigation,
}: ConversationViewProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const state = useConversation(thread)
  const { conversation, mails, hasFailed, retry, newest, activeReplyId } = state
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
  const isBundle = thread.bundled.length > 0

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3">
        {navigation}
        <ConversationActions thread={thread} state={state} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex flex-col gap-3 px-5 py-4">
          <h2 className="app-title wrap-anywhere">
            {thread.subject}
            {thread.messageCount > 1 && (
              <span className="ml-2 font-normal text-muted-foreground tabular-nums">
                [{format.number(thread.messageCount)}]
              </span>
            )}
          </h2>
          {conversation ? (
            <>
              <p className="app-body flex items-center gap-2 text-muted-foreground">
                <CalendarIcon aria-hidden="true" className="size-3.5" />
                {conversation.periodLabel}
              </p>
              <div className="-ml-1 flex flex-wrap items-center gap-1">
                <CategoryMenu categories={thread.categories} />
                <Separator
                  orientation="vertical"
                  className="mx-1.5 my-auto h-4! max-sm:hidden"
                />
                <PeopleList people={conversation.people} />
              </div>
              {files.length > 0 && <ConversationFiles files={files} />}
            </>
          ) : (
            !hasFailed && (
              <>
                <Skeleton className="h-4 w-36 rounded-md" />
                <Skeleton className="h-7 w-64 rounded-md" />
              </>
            )
          )}
        </div>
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
          <ReplyZone state={state} conversation={conversation} />
        )}
      </div>
    </>
  )
}
