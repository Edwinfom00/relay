"use client"

import { useFormatter, useTranslations } from "next-intl"
import type {
  InboxMailbox,
  ScheduledGroup,
  ScheduledItem,
  ThreadItem,
} from "@/modules/inbox/@types"
import { ThreadRow } from "./thread-row"

type ScheduledListProps = {
  groups: ScheduledGroup[]
  openId?: string
  taggedMailboxes: InboxMailbox[]
  onOpen: (id: string) => void
}

export function ScheduledList({
  groups,
  openId,
  taggedMailboxes,
  onOpen,
}: ScheduledListProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const order = groups.flatMap(({ mails }) => mails.map(({ id }) => id))

  function toRow(mail: ScheduledItem): ThreadItem {
    const { id, mailboxId, person, logo, title, subject, snippet } = mail
    return {
      id,
      mailboxId,
      person,
      logo,
      title,
      subject,
      snippet,
      messageCount: 1,
      receivedAt: mail.sendsAt,
      receivedLabel: mail.sendsLabel,
      isUnread: false,
      isStarred: false,
      hasAttachments: mail.files.length > 0,
      isInInbox: false,
      problem: mail.failure ? t(mail.failure) : undefined,
      categories: [],
      bundled: [],
    }
  }

  return (
    <div className="flex flex-col gap-5 px-1.5 pb-8">
      {groups.map(({ id, mails }) => (
        <section key={id} aria-labelledby={`scheduled-${id}`}>
          <h2 id={`scheduled-${id}`} className="app-heading px-2.5 pb-2">
            {t(`groups.${id}`)}
            <span className="ml-1.5 font-normal text-muted-foreground tabular-nums">
              [{format.number(mails.length)}]
            </span>
          </h2>
          <ul className="flex flex-col gap-0.5">
            {mails.map((mail) => (
              <ThreadRow
                key={mail.id}
                hasEntrance
                thread={toRow(mail)}
                taggedMailboxes={taggedMailboxes}
                order={order.indexOf(mail.id)}
                isOpen={mail.id === openId}
                isSelecting={false}
                isSelected={false}
                onOpen={() => onOpen(mail.id)}
                onToggle={() => undefined}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
