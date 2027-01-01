import "server-only"
import { getFormatter, getTranslations } from "next-intl/server"
import { timeZoneCity } from "@/lib/time-zone"
import { isRetrying, type ListedScheduledMail } from "@/modules/email/server"
import type { ScheduledGroup, ScheduledItem } from "@/modules/inbox/@types"
import { SEND_REFUSALS, THREAD_GROUPS } from "@/modules/inbox/constants"
import { logoOf } from "./sender-logos"
import { createUpcomingLabels } from "./upcoming-labels"

export async function groupScheduledMails(
  mails: ListedScheduledMail[],
  readerTimeZone?: string
): Promise<ScheduledGroup[]> {
  const timeZone = readerTimeZone ?? mails[0]?.timeZone
  const [format, t] = await Promise.all([
    getFormatter(),
    getTranslations("inbox"),
  ])
  const upcoming = createUpcomingLabels(format, timeZone)

  const sorted = mails.map((mail) => {
    const { sendsAt, to, cc, bcc, failure, status } = mail
    const people = to.length > 0 ? to : [...cc, ...bcc]
    const item: ScheduledItem = {
      id: mail.id,
      mailboxId: mail.mailboxId,
      person: people[0] ?? "",
      logo: logoOf(people[0]),
      title:
        people.length > 0
          ? t("to", { names: format.list(people) })
          : t("noRecipient"),
      subject: mail.subject || t("noSubject"),
      snippet: mail.snippet,
      to,
      cc,
      bcc,
      files: mail.files,
      sendsAt: sendsAt.toISOString(),
      sendsLabel: upcoming.labelOf(sendsAt),
      sendsTitle: upcoming.titleOf(sendsAt),
      zoneCity: timeZoneCity(timeZone ?? mail.timeZone),
      postmark: {
        day: format.dateTime(sendsAt, { day: "numeric", timeZone }),
        month: format.dateTime(sendsAt, { month: "short", timeZone }),
        year: format.dateTime(sendsAt, { year: "numeric", timeZone }),
      },
      status,
      isRetrying: isRetrying(mail),
      isAnswer: !!mail.answeredId,
      failure: status === "failed" ? SEND_REFUSALS[failure ?? "uncertain"] : null,
      savedAt: mail.createdAt.toISOString(),
    }
    return {
      group: status === "failed" ? "unsent" : upcoming.groupOf(sendsAt),
      item,
    }
  })

  return THREAD_GROUPS.map((id) => ({
    id,
    mails: sorted.filter(({ group }) => group === id).map(({ item }) => item),
  })).filter((group) => group.mails.length > 0)
}
