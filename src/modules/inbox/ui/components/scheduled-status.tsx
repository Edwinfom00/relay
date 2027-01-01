"use client"

import { CalendarClockIcon, TriangleAlertIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { Spinner } from "@/components/ui/spinner"
import { useNow } from "@/hooks/use-now"
import type { ScheduledItem } from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"

type ScheduledStatusProps = {
  mail: ScheduledItem
}

const STATUS_CLASS_NAME =
  "flex shrink-0 items-start gap-2.5 border-y px-5 py-3 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0"

export function ScheduledStatus({ mail }: ScheduledStatusProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const now = useNow()

  if (mail.failure) {
    return (
      <div role="alert" className={`${STATUS_CLASS_NAME} text-destructive`}>
        <TriangleAlertIcon aria-hidden="true" />
        <div className="flex flex-col gap-0.5">
          <p className="app-heading">
            {mail.failure === INBOX_ERROR_MESSAGES.sendUncertain
              ? t("schedule.uncertain")
              : t("schedule.failed")}
          </p>
          <p className="app-body text-foreground">{t(mail.failure)}</p>
        </div>
      </div>
    )
  }

  if (mail.status === "sending") {
    return (
      <div role="status" className={STATUS_CLASS_NAME}>
        <Spinner />
        <p className="app-item">{t("schedule.sending")}</p>
      </div>
    )
  }

  const sendsAt = new Date(mail.sendsAt)
  return (
    <div className={STATUS_CLASS_NAME}>
      <CalendarClockIcon
        aria-hidden="true"
        className="text-secondary dark:text-foreground"
      />
      <div className="flex flex-col gap-0.5">
        <p className="app-heading">
          {t("schedule.leaves", { time: mail.sendsTitle })}
        </p>
        <p className="app-body text-muted-foreground">
          {mail.isRetrying
            ? t("schedule.retrying")
            : [
                now && sendsAt > now
                  ? format.relativeTime(sendsAt, now)
                  : undefined,
                t("schedule.zone", { city: mail.zoneCity }),
              ]
                .filter(Boolean)
                .join(" · ")}
        </p>
      </div>
    </div>
  )
}
