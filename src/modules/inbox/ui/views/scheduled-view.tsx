import { getScheduled } from "@/modules/inbox/server/queries"
import { groupScheduledMails } from "@/modules/inbox/server/scheduled-items"
import { ScheduledDesk } from "@/modules/inbox/ui/components/scheduled-desk"

type ScheduledViewProps = {
  mailboxId?: string
}

export async function ScheduledView({ mailboxId }: ScheduledViewProps) {
  const { mails, mailboxes, timeZone } = await getScheduled(mailboxId)

  return (
    <ScheduledDesk
      key={mailboxId}
      groups={await groupScheduledMails(mails, timeZone)}
      mailboxes={mailboxes}
      selectedMailboxId={mailboxId}
      timeZone={timeZone}
    />
  )
}
