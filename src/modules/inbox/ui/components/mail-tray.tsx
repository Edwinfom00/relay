"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { closeEveryMail, useMailComposer } from "@/hooks/use-mail-composer"
import type { InboxMailbox, WorkspaceStamp } from "@/modules/inbox/@types"
import { ReaderTimeZone } from "@/modules/inbox/hooks/use-reader-time-zone"
import { MailComposer } from "./mail-composer"

type MailTrayProps = {
  mailboxes: InboxMailbox[]
  workspace: WorkspaceStamp
  timeZone?: string
}

export function MailTray({ mailboxes, workspace, timeZone }: MailTrayProps) {
  const t = useTranslations("inbox.compose")
  const { mails, activeId } = useMailComposer()

  useEffect(() => closeEveryMail, [])

  return (
    <ReaderTimeZone value={timeZone}>
      <ul
        aria-label={t("tray")}
        className="hidden shrink-0 justify-end gap-2 overflow-x-auto px-2 pb-2 has-data-folded-mail:flex max-md:pt-2"
      >
        {mails.map((mail) => (
          <MailComposer
            key={mail.id}
            mail={mail}
            isActive={mail.id === activeId}
            mailboxes={mailboxes}
            workspace={workspace}
          />
        ))}
      </ul>
    </ReaderTimeZone>
  )
}
