"use client"

import { useFormatter, useTranslations } from "next-intl"
import type { InboxMailbox, ThreadItem } from "@/modules/inbox/@types"
import { useOpenDraft } from "@/modules/inbox/hooks/use-open-draft"
import { ThreadRow } from "./thread-row"

type DraftListProps = {
  drafts: ThreadItem[]
  taggedMailboxes: InboxMailbox[]
}

export function DraftList({ drafts, taggedMailboxes }: DraftListProps) {
  const t = useTranslations("inbox.compose")
  const format = useFormatter()
  const { openDraft, openId } = useOpenDraft()

  return (
    <section aria-labelledby="new-mail-drafts" className="px-1.5 pb-5">
      <h2 id="new-mail-drafts" className="app-heading px-2.5 pb-2">
        {t("drafts")}
        <span className="ml-1.5 font-normal text-muted-foreground tabular-nums">
          [{format.number(drafts.length)}]
        </span>
      </h2>
      <ul className="flex flex-col gap-0.5">
        {drafts.map((draft, order) => (
          <ThreadRow
            key={draft.id}
            hasEntrance
            thread={draft}
            taggedMailboxes={taggedMailboxes}
            order={order}
            isOpen={draft.id === openId}
            isSelecting={false}
            isSelected={false}
            onOpen={() => void openDraft(draft.id)}
            onToggle={() => undefined}
          />
        ))}
      </ul>
    </section>
  )
}
