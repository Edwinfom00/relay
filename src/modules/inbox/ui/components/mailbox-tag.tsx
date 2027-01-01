import { useTranslations } from "next-intl"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { mailboxLabel } from "@/lib/mailbox-label"
import type { InboxMailbox } from "@/modules/inbox/@types"

type MailboxTagProps = {
  mailbox: InboxMailbox
  mailboxes: InboxMailbox[]
}

export function MailboxTag({ mailbox, mailboxes }: MailboxTagProps) {
  const t = useTranslations("inbox")
  const title = t("inMailbox", { mailbox: mailbox.address })

  return (
    <span
      title={title}
      className="app-meta flex h-5 max-w-28 shrink-0 items-center gap-1 rounded-sm border bg-background px-1.5 text-muted-foreground"
    >
      <MailProviderIcon
        provider={mailbox.provider}
        className="size-3 shrink-0"
      />
      <span aria-hidden="true" className="truncate">
        {mailboxLabel(mailbox, mailboxes)}
      </span>
      <span className="sr-only">{title}</span>
    </span>
  )
}
