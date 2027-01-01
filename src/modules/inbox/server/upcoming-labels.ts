import "server-only"
import { addDays } from "date-fns"
import type { getFormatter } from "next-intl/server"
import type { ThreadGroupId } from "@/modules/inbox/@types"
import { RECENT_DAYS } from "@/modules/inbox/constants"

type Formatter = Awaited<ReturnType<typeof getFormatter>>

export function createUpcomingLabels(format: Formatter, timeZone?: string) {
  const now = new Date()
  const nextDaysEnd = addDays(now, RECENT_DAYS - 1)

  function dayOf(date: Date) {
    return format.dateTime(date, { dateStyle: "short", timeZone })
  }

  const today = dayOf(now)
  const tomorrow = dayOf(addDays(now, 1))

  function groupOf(date: Date): ThreadGroupId {
    const day = dayOf(date)
    if (day === today || date < now) return "today"
    if (day === tomorrow) return "tomorrow"
    return date < nextDaysEnd ? "next" : "later"
  }

  function labelOf(date: Date) {
    const group = groupOf(date)
    if (group === "later") {
      return format.dateTime(date, { day: "numeric", month: "short", timeZone })
    }
    return format.dateTime(date, {
      weekday: group === "next" ? "short" : undefined,
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    })
  }

  function titleOf(date: Date) {
    return format.dateTime(date, {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    })
  }

  return { groupOf, labelOf, titleOf }
}
