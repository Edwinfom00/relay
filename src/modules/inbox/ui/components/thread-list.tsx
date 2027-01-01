"use client"

import { useFormatter, useTranslations } from "next-intl"
import type { InboxMailbox, ThreadGroup } from "@/modules/inbox/@types"
import { INBOX_THREADS_MAX } from "@/modules/inbox/constants"
import type { OpenThread } from "@/modules/inbox/hooks/use-open-thread"
import type { ThreadSelection } from "@/modules/inbox/hooks/use-thread-selection"
import { ThreadRow } from "./thread-row"

type ThreadListProps = {
  groups: ThreadGroup[]
  hasMore: boolean
  hasEntrance: boolean
  reading: OpenThread
  selection: ThreadSelection
  taggedMailboxes: InboxMailbox[]
}

export function ThreadList({
  groups,
  hasMore,
  hasEntrance,
  reading,
  selection,
  taggedMailboxes,
}: ThreadListProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const order = groups.flatMap(({ threads }) => threads.map(({ id }) => id))

  return (
    <div className="flex flex-col gap-5 px-1.5 pb-8">
      {groups.map(({ id, threads }) => (
        <section key={id} aria-labelledby={`threads-${id}`}>
          <h2
            id={`threads-${id}`}
            className="app-heading px-2.5 pb-2 text-foreground"
          >
            {t(`groups.${id}`)}
            <span className="ml-1.5 font-normal text-muted-foreground tabular-nums">
              [{format.number(threads.length)}
              {hasMore && "+"}]
            </span>
          </h2>
          <ul className="flex flex-col gap-0.5">
            {threads.map((thread) => (
              <ThreadRow
                key={thread.id}
                thread={thread}
                taggedMailboxes={taggedMailboxes}
                order={order.indexOf(thread.id)}
                hasEntrance={hasEntrance}
                isOpen={reading.thread?.id === thread.id}
                isSelecting={selection.isSelecting}
                isSelected={selection.selectedIds.includes(thread.id)}
                onOpen={() => reading.openThread(thread.id)}
                onToggle={() => selection.toggleThread(thread.id)}
              />
            ))}
          </ul>
        </section>
      ))}
      {hasMore && (
        <p className="app-meta px-2.5 text-center text-balance text-muted-foreground">
          {t("limit", { count: INBOX_THREADS_MAX })}
        </p>
      )}
    </div>
  )
}
