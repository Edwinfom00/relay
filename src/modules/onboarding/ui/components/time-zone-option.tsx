import { Combobox } from "@base-ui/react/combobox"
import { MoonIcon, SunIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import {
  formatOffset,
  timeZoneCity,
  timeZoneOffsetHours,
  timeZoneRegion,
  utcHours,
  wrapHours,
} from "@/lib/time-zone"
import {
  NIGHT_END_HOUR,
  NIGHT_START_HOUR,
} from "@/modules/onboarding/constants/time-zone-dial"

type TimeZoneOptionProps = {
  timeZone: string
  now: Date
  isDetected: boolean
}

export function TimeZoneOption({
  timeZone,
  now,
  isDetected,
}: TimeZoneOptionProps) {
  const t = useTranslations("onboarding.profile")
  const format = useFormatter()
  const offsetHours = timeZoneOffsetHours(timeZone, now)
  const localHour = wrapHours(utcHours(now) + offsetHours)
  const isNight = localHour >= NIGHT_START_HOUR || localHour < NIGHT_END_HOUR
  const DaylightIcon = isNight ? MoonIcon : SunIcon
  const details = [
    isDetected ? t("detected") : timeZoneRegion(timeZone),
    formatOffset(offsetHours),
  ]

  return (
    <Combobox.Item
      value={timeZone}
      className="group/zone flex cursor-default items-center gap-3 rounded-md px-3 py-2 outline-none select-none data-highlighted:bg-secondary data-highlighted:text-secondary-foreground"
    >
      <DaylightIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground group-data-highlighted/zone:text-secondary-foreground"
      />
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="truncate text-base font-medium">
          {timeZoneCity(timeZone)}
        </span>
        <span className="truncate text-sm text-muted-foreground group-data-highlighted/zone:text-secondary-foreground">
          {details.filter(Boolean).join(", ")}
        </span>
      </span>
      <span className="text-base tabular-nums">
        {format.dateTime(now, {
          timeZone,
          hour: "numeric",
          minute: "2-digit",
        })}
      </span>
    </Combobox.Item>
  )
}
