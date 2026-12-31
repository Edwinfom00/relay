"use client"

import { useFormatter } from "next-intl"
import {
  formatOffset,
  shortestTurn,
  timeZoneCity,
  timeZoneOffsetHours,
  utcHours,
} from "@/lib/time-zone"
import { cn } from "@/lib/utils"
import {
  DEGREES_PER_HOUR,
  DIAL_HOURS,
  DIAL_LABEL_CLEARANCE_HOURS,
} from "@/modules/onboarding/constants/time-zone-dial"
import type { useTimeZoneDial } from "@/modules/onboarding/hooks/use-time-zone-dial"

type TimeZoneDialProps = ReturnType<typeof useTimeZoneDial> & {
  now: Date | null
}

const NIGHT_BAND_PATH =
  "M-584.95 -77.01A590 590 0 0 1 584.95 -77.01L515.55 -67.87A520 520 0 0 0 -515.55 -67.87Z"

const HOUR_LABEL_RADIUS = 547

const CITY_LABEL_RADIUS = 624

const TURN_MOTION =
  "transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

function isNightHour(hour: number) {
  return hour < 6 || hour > 18
}

export function TimeZoneDial({
  now,
  cities,
  position,
  isDragging,
  shownTimeZone,
  dialProps,
}: TimeZoneDialProps) {
  const format = useFormatter()

  if (!now || !shownTimeZone) return null

  const shownOffset = timeZoneOffsetHours(shownTimeZone, now)

  return (
    <svg
      viewBox="-700 -680 1400 420"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      className={cn(
        "size-full touch-pan-y select-none",
        isDragging ? "cursor-grabbing" : "cursor-grab"
      )}
      {...dialProps}
    >
      <circle r="680" className="fill-transparent" />
      <g className="motion-safe:animate-dial-rise">
        <g
          className={cn(!isDragging && TURN_MOTION)}
          style={{ transform: `rotate(${-position * DEGREES_PER_HOUR}deg)` }}
        >
          <g transform={`rotate(${-utcHours(now) * DEGREES_PER_HOUR})`}>
            <circle r="590" className="fill-none stroke-border" strokeWidth="1.5" />
            <circle r="520" className="fill-none stroke-border" strokeWidth="1.5" />
            <path d={NIGHT_BAND_PATH} className="fill-showcase" />
            {DIAL_HOURS.map((hour) => (
              <g key={hour} transform={`rotate(${hour * DEGREES_PER_HOUR})`}>
                <text
                  y={-HOUR_LABEL_RADIUS}
                  textAnchor="middle"
                  className={cn(
                    "text-[24px] font-medium tabular-nums",
                    isNightHour(hour) ? "fill-white" : "fill-foreground"
                  )}
                >
                  {hour}
                </text>
                <path
                  d="M0 -590V-578"
                  transform={`rotate(${DEGREES_PER_HOUR / 2})`}
                  className={cn(
                    "stroke-2",
                    isNightHour(hour + 0.5)
                      ? "stroke-white/60"
                      : "stroke-foreground/40"
                  )}
                />
              </g>
            ))}
          </g>
          {cities.map(({ timeZone, offsetHours }) => {
            const isShown = timeZone === shownTimeZone
            const isCrowded =
              !isShown &&
              Math.abs(shortestTurn(shownOffset, offsetHours)) <
                DIAL_LABEL_CLEARANCE_HOURS
            return (
              <g
                key={timeZone}
                transform={`rotate(${offsetHours * DEGREES_PER_HOUR})`}
              >
                <text
                  y={-CITY_LABEL_RADIUS}
                  textAnchor="middle"
                  className={cn(
                    "text-[20px] transition-[opacity,fill] duration-300",
                    isShown
                      ? "fill-foreground font-medium"
                      : "fill-muted-foreground hover:fill-foreground",
                    isCrowded && "opacity-0"
                  )}
                >
                  {timeZoneCity(timeZone)}
                </text>
              </g>
            )
          })}
        </g>
        <path
          d="M0 -604V-506"
          className="stroke-background"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M0 -604V-506"
          className="stroke-secondary"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <g className="motion-safe:animate-in motion-safe:delay-700 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
        <text
          y="-400"
          textAnchor="middle"
          className="fill-foreground font-heading text-[84px] tracking-[-0.04em]"
        >
          {format.dateTime(now, {
            timeZone: shownTimeZone,
            hour: "numeric",
            minute: "2-digit",
          })}
        </text>
        <text
          y="-358"
          textAnchor="middle"
          className="fill-muted-foreground text-[20px]"
        >
          {`${format.dateTime(now, {
            timeZone: shownTimeZone,
            weekday: "long",
            day: "numeric",
            month: "long",
          })}, ${formatOffset(shownOffset)}`}
        </text>
      </g>
    </svg>
  )
}
