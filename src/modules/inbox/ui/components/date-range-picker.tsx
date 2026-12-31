"use client"

import { format as formatDay, parseISO } from "date-fns"
import { enUS, fr } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"
import { useFormatter, useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { DAY_FORMAT } from "@/modules/inbox/constants"

type DateRangePickerProps = {
  firstDay: string
  lastDay: string
  isInvalid: boolean
  onChange: (firstDay: string, lastDay: string) => void
}

const CALENDAR_LOCALES = { en: enUS, fr }

function toDate(day: string) {
  return day ? parseISO(day) : undefined
}

function toDay(date?: Date) {
  return date ? formatDay(date, DAY_FORMAT) : ""
}

export function DateRangePicker({
  firstDay,
  lastDay,
  isInvalid,
  onChange,
}: DateRangePickerProps) {
  const t = useTranslations("inbox.filters")
  const format = useFormatter()
  const locale = useLocale()
  const from = toDate(firstDay)
  const to = toDate(lastDay)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            aria-invalid={isInvalid}
            className="app-item h-10 w-full justify-start gap-2 rounded-md px-3 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-top-1 sm:w-fit sm:min-w-64"
          />
        }
      >
        <CalendarIcon className="text-muted-foreground" />
        {from
          ? format.dateTimeRange(from, to ?? from, { dateStyle: "medium" })
          : t("pickDates")}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto rounded-md p-1">
        <Calendar
          mode="range"
          locale={CALENDAR_LOCALES[locale]}
          defaultMonth={to ?? from}
          selected={{ from, to }}
          disabled={{ after: new Date() }}
          className="[--cell-size:--spacing(9)]"
          onSelect={(range) => onChange(toDay(range?.from), toDay(range?.to))}
        />
      </PopoverContent>
    </Popover>
  )
}
