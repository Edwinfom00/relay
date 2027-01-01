"use client"

import { useId } from "react"
import { format as formatDay, parseISO } from "date-fns"
import { enUS, fr } from "date-fns/locale"
import { ChevronLeftIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  addLocalDays,
  atClock,
  clockOf,
  dayOf,
  MOMENT_DAYS_MAX,
  type MomentPurpose,
} from "@/lib/local-moment"
import { DAY_FORMAT, INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"

type MomentCalendarProps = {
  purpose: MomentPurpose
  localTime: string
  today: string
  isPast: boolean
  onChange: (localTime: string) => void
  onBack: () => void
  onConfirm: () => void
}

const CALENDAR_LOCALES = { en: enUS, fr }

export function MomentCalendar({
  purpose,
  localTime,
  today,
  isPast,
  onChange,
  onBack,
  onConfirm,
}: MomentCalendarProps) {
  const t = useTranslations("inbox")
  const locale = useLocale()
  const timeId = useId()
  const errorId = useId()
  const day = dayOf(localTime)

  return (
    <div className="flex flex-col motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-right-2">
      <Calendar
        mode="single"
        required
        locale={CALENDAR_LOCALES[locale]}
        defaultMonth={parseISO(day)}
        selected={parseISO(day)}
        disabled={{
          before: parseISO(today),
          after: parseISO(addLocalDays(today, MOMENT_DAYS_MAX)),
        }}
        className="mx-auto [--cell-size:--spacing(9)]"
        onSelect={(date) =>
          onChange(atClock(formatDay(date, DAY_FORMAT), clockOf(localTime)))
        }
      />
      <div className="flex items-center gap-2 border-t p-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("moment.back")}
          title={t("moment.back")}
          className="rounded-md text-muted-foreground"
          onClick={onBack}
        >
          <ChevronLeftIcon />
        </Button>
        <label htmlFor={timeId} className="sr-only">
          {t("moment.time")}
        </label>
        <Input
          id={timeId}
          type="time"
          value={clockOf(localTime)}
          aria-invalid={isPast}
          aria-describedby={isPast ? errorId : undefined}
          className="h-8 flex-1 rounded-md tabular-nums dark:scheme-dark"
          onChange={(event) => {
            if (event.target.value) {
              onChange(atClock(day, event.target.value.slice(0, 5)))
            }
          }}
        />
        <Button
          variant="secondary"
          disabled={isPast}
          className="rounded-md"
          onClick={onConfirm}
        >
          {t(`moment.confirm.${purpose}`)}
        </Button>
      </div>
      {isPast && (
        <p
          id={errorId}
          role="alert"
          className="app-meta px-3 pb-2.5 text-destructive"
        >
          {t(INBOX_ERROR_MESSAGES.momentPast)}
        </p>
      )}
    </div>
  )
}
