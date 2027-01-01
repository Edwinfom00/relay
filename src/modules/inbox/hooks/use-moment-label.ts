"use client"

import { useFormatter } from "next-intl"
import { dayOf, toInstant, type LocalMoment } from "@/lib/local-moment"

export function useMomentLabel() {
  const format = useFormatter()

  return {
    labelOf: (moment: LocalMoment) =>
      format.dateTime(toInstant(moment), {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
        timeZone: moment.timeZone,
      }),
    shortLabelOf: (moment: LocalMoment, today: string) =>
      format.dateTime(toInstant(moment), {
        weekday: dayOf(moment.localTime) === today ? undefined : "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: moment.timeZone,
      }),
  }
}
