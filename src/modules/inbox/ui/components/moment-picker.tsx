"use client"

import { useState } from "react"
import { CalendarDaysIcon, ChevronRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { PopoverDescription, PopoverTitle } from "@/components/ui/popover"
import { useNow } from "@/hooks/use-now"
import {
  addLocalDays,
  atClock,
  dayOf,
  DEFAULT_CLOCK_TIME,
  listMoments,
  toInstant,
  toLocalTime,
  type LocalMoment,
  type MomentPurpose,
} from "@/lib/local-moment"
import { MOMENT_ICONS } from "@/modules/inbox/constants/moments"
import { useMomentLabel } from "@/modules/inbox/hooks/use-moment-label"
import { useReaderTimeZone } from "@/modules/inbox/hooks/use-reader-time-zone"
import { ClockPostmark } from "./clock-postmark"
import { MomentCalendar } from "./moment-calendar"

type MomentPickerProps = {
  purpose: MomentPurpose
  title: string
  hint: string
  onPick: (moment: LocalMoment) => void
  children?: React.ReactNode
}

export const MOMENT_POPOVER_CLASS_NAME =
  "w-84 max-w-[calc(100vw-1rem)] gap-0 overflow-hidden rounded-md p-0"

export const MOMENT_ROW_CLASS_NAME =
  "app-item group/moment flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground [&>svg]:transition-[color,rotate] [&>svg]:duration-300 hover:[&>svg]:-rotate-6 hover:[&>svg]:text-secondary focus-visible:[&>svg]:text-secondary dark:hover:[&>svg]:text-foreground dark:focus-visible:[&>svg]:text-foreground"

export function MomentPicker({
  purpose,
  title,
  hint,
  onPick,
  children,
}: MomentPickerProps) {
  const t = useTranslations("inbox.moment")
  const timeZone = useReaderTimeZone()
  const { labelOf, shortLabelOf } = useMomentLabel()
  const now = useNow()
  const [previewed, setPreviewed] = useState<string>()
  const [custom, setCustom] = useState<string>()
  if (!now) return null

  const today = dayOf(toLocalTime(now, timeZone))
  const moments = listMoments(purpose, now, timeZone)
  const tomorrow = atClock(addLocalDays(today, 1), DEFAULT_CLOCK_TIME)
  const shown = custom ?? previewed ?? moments[0]?.localTime ?? tomorrow

  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b py-3.5 pr-4 pl-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <PopoverTitle className="app-heading">{title}</PopoverTitle>
          <p className="app-meta text-pretty text-muted-foreground tabular-nums">
            {labelOf({ localTime: shown, timeZone })}
          </p>
        </div>
        <ClockPostmark localTime={shown} />
      </div>
      {custom ? (
        <MomentCalendar
          purpose={purpose}
          localTime={custom}
          today={today}
          isPast={toInstant({ localTime: custom, timeZone }) <= now}
          onChange={setCustom}
          onBack={() => setCustom(undefined)}
          onConfirm={() => onPick({ localTime: custom, timeZone })}
        />
      ) : (
        <>
          <div className="flex flex-col p-1.5">
            {children}
            {moments.map(({ preset, localTime }) => {
              const Icon = MOMENT_ICONS[preset]
              return (
                <button
                  key={preset}
                  type="button"
                  className={MOMENT_ROW_CLASS_NAME}
                  onPointerEnter={() => setPreviewed(localTime)}
                  onFocus={() => setPreviewed(localTime)}
                  onClick={() => onPick({ localTime, timeZone })}
                >
                  <Icon aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">
                    {t(`presets.${preset}`)}
                  </span>
                  <span className="app-meta shrink-0 text-muted-foreground tabular-nums">
                    {shortLabelOf({ localTime, timeZone }, today)}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="border-t p-1.5">
            <button
              type="button"
              className={MOMENT_ROW_CLASS_NAME}
              onClick={() => setCustom(tomorrow)}
            >
              <CalendarDaysIcon aria-hidden="true" />
              <span className="flex-1">{t("custom")}</span>
              <ChevronRightIcon aria-hidden="true" />
            </button>
          </div>
        </>
      )}
      <PopoverDescription className="app-meta border-t bg-muted/50 px-4 py-2.5 text-pretty">
        {hint}
      </PopoverDescription>
    </>
  )
}
