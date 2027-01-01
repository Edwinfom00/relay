import { addDays, format, parseISO } from "date-fns"
import { timeZoneOffsetHours } from "@/lib/time-zone"

export type LocalMoment = {
  localTime: string
  timeZone: string
}

export const LOCAL_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

export const MOMENT_DAYS_MAX = 365

export const DEFAULT_CLOCK_TIME = "08:00"

const DAY_FORMAT = "yyyy-MM-dd"

const HOUR_MS = 60 * 60_000

const LATER_TODAY_HOURS = 3

const LATEST_HOUR_TODAY = 20

const EVENING_HOUR = 18

const AFTERNOON_HOUR = 13

const SATURDAY = 6

const MONDAY = 1

const DAYS_PER_WEEK = 7

export const MOMENT_PRESETS = [
  "laterToday",
  "evening",
  "tomorrow",
  "tomorrowAfternoon",
  "weekend",
  "monday",
] as const

export type MomentPreset = (typeof MOMENT_PRESETS)[number]

export type MomentPurpose = "snooze" | "send"

const PURPOSE_PRESETS: Record<MomentPurpose, MomentPreset[]> = {
  snooze: ["laterToday", "evening", "tomorrow", "weekend", "monday"],
  send: ["evening", "tomorrow", "tomorrowAfternoon", "monday"],
}

function shiftBy(date: Date, hours: number) {
  return new Date(date.getTime() + Math.round(hours * HOUR_MS))
}

export function toLocalTime(instant: Date, timeZone: string) {
  return shiftBy(instant, timeZoneOffsetHours(timeZone, instant))
    .toISOString()
    .slice(0, "yyyy-MM-ddTHH:mm".length)
}

export function toInstant({ localTime, timeZone }: LocalMoment) {
  const wallClock = new Date(`${localTime}:00Z`)
  const guess = shiftBy(wallClock, -timeZoneOffsetHours(timeZone, wallClock))
  return shiftBy(wallClock, -timeZoneOffsetHours(timeZone, guess))
}

export function dayOf(localTime: string) {
  return localTime.slice(0, DAY_FORMAT.length)
}

export function clockOf(localTime: string) {
  return localTime.slice(DAY_FORMAT.length + 1)
}

export function atClock(day: string, clock: string) {
  return `${day}T${clock}`
}

export function addLocalDays(day: string, count: number) {
  return format(addDays(parseISO(day), count), DAY_FORMAT)
}

function atHour(day: string, hour: number) {
  return atClock(day, `${String(hour).padStart(2, "0")}:00`)
}

function daysUntil(today: string, weekday: number) {
  const distance =
    (weekday - parseISO(today).getDay() + DAYS_PER_WEEK) % DAYS_PER_WEEK
  return distance || DAYS_PER_WEEK
}

export function listMoments(
  purpose: MomentPurpose,
  now: Date,
  timeZone: string
) {
  const localNow = toLocalTime(now, timeZone)
  const today = dayOf(localNow)
  const hour = Number(clockOf(localNow).slice(0, 2))
  const tomorrow = addLocalDays(today, 1)
  const laterHour = hour + LATER_TODAY_HOURS
  const weekend = daysUntil(today, SATURDAY)
  const monday = daysUntil(today, MONDAY)

  const times: Record<MomentPreset, string | undefined> = {
    laterToday:
      laterHour <= LATEST_HOUR_TODAY && laterHour !== EVENING_HOUR
        ? atHour(today, laterHour)
        : undefined,
    evening: hour < EVENING_HOUR - 1 ? atHour(today, EVENING_HOUR) : undefined,
    tomorrow: atClock(tomorrow, DEFAULT_CLOCK_TIME),
    tomorrowAfternoon: atHour(tomorrow, AFTERNOON_HOUR),
    weekend:
      weekend > 1 && weekend < DAYS_PER_WEEK - 1
        ? atClock(addLocalDays(today, weekend), DEFAULT_CLOCK_TIME)
        : undefined,
    monday:
      monday > 1
        ? atClock(addLocalDays(today, monday), DEFAULT_CLOCK_TIME)
        : undefined,
  }
  return PURPOSE_PRESETS[purpose].flatMap((preset) => {
    const localTime = times[preset]
    return localTime ? [{ preset, localTime }] : []
  })
}
