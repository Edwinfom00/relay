"use client"

import { useFormatter, useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type {
  Conversation,
  MailFile,
  ThreadItem,
} from "@/modules/inbox/@types"
import { CategoryMenu } from "./category-menu"
import { ConversationFiles } from "./conversation-files"
import { DatePostmark } from "./date-postmark"
import { PeopleList } from "./people-list"

type ConversationHeadingProps = {
  thread: ThreadItem
  conversation?: Conversation
  files: MailFile[]
  isLoading: boolean
}

export function ConversationHeading({
  thread,
  conversation,
  files,
  isLoading,
}: ConversationHeadingProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()

  return (
    <div className="@container flex shrink-0 flex-col gap-3 px-5 py-5">
      <div className="flex min-h-20 items-center gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="app-title text-pretty wrap-anywhere">
              {thread.subject}
              {thread.messageCount > 1 && (
                <span className="ml-2 font-normal text-muted-foreground tabular-nums">
                  <span aria-hidden="true">
                    [{format.number(thread.messageCount)}]
                  </span>
                  <span className="sr-only">
                    {t("messages", { count: thread.messageCount })}
                  </span>
                </span>
              )}
            </h2>
            {conversation && (
              <p
                className={cn(
                  "app-body text-muted-foreground",
                  conversation.postmark &&
                    !conversation.spansDays &&
                    "@lg:sr-only"
                )}
              >
                {conversation.periodLabel}
              </p>
            )}
          </div>
          {conversation && (
            <div className="flex flex-wrap items-center gap-1.5">
              <CategoryMenu categories={thread.categories} />
              <PeopleList people={conversation.people} />
            </div>
          )}
          {isLoading && (
            <div className="flex gap-1.5">
              <Skeleton className="h-7 w-28 rounded-md" />
              <Skeleton className="h-7 w-36 rounded-md" />
            </div>
          )}
        </div>
        {conversation?.postmark && (
          <DatePostmark date={conversation.postmark} />
        )}
      </div>
      {files.length > 0 && <ConversationFiles files={files} />}
    </div>
  )
}
