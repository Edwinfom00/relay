const HOURS_PER_DAY = 24

const MINUTES_PER_HOUR = 60

const OFFSET_PATTERN = /^GMT(?:([+-])(\d{2}):(\d{2}))?/

export function isTimeZone(value: string) {
  if (!/^[A-Za-z]/.test(value)) return false
  try {
    new Intl.DateTimeFormat("en", { timeZone: value })
    return true
  } catch {
    return false
  }
}

export function detectTimeZone() {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone
}

export function listTimeZones() {
  return Intl.supportedValuesOf("timeZone")
}

export function timeZoneCity(timeZone: string) {
  return (timeZone.split("/").at(-1) ?? timeZone).replaceAll("_", " ")
}

export function timeZoneRegion(timeZone: string) {
  return timeZone.includes("/") ? timeZone.split("/")[0] : ""
}

export function timeZoneOffsetHours(timeZone: string, date: Date) {
  const name = new Intl.DateTimeFormat("en", {
    timeZone,
    timeZoneName: "longOffset",
  })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value
  const [, sign, hours, minutes] = name?.match(OFFSET_PATTERN) ?? []
  if (!sign) return 0

  const offset = Number(hours) + Number(minutes) / MINUTES_PER_HOUR
  return sign === "-" ? -offset : offset
}

export function formatOffset(offsetHours: number) {
  const totalMinutes = Math.round(Math.abs(offsetHours) * MINUTES_PER_HOUR)
  if (totalMinutes === 0) return "UTC"

  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR)
  const minutes = totalMinutes % MINUTES_PER_HOUR
  const sign = offsetHours < 0 ? "−" : "+"
  return `UTC${sign}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`
}

export function utcHours(date: Date) {
  return date.getUTCHours() + date.getUTCMinutes() / MINUTES_PER_HOUR
}

export function wrapHours(hours: number) {
  return ((hours % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY
}

export function shortestTurn(fromHours: number, toHours: number) {
  const turn = wrapHours(toHours - fromHours)
  return turn > HOURS_PER_DAY / 2 ? turn - HOURS_PER_DAY : turn
}
