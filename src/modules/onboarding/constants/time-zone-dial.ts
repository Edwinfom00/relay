export const DIAL_TIME_ZONES = [
  "Pacific/Pago_Pago",
  "Pacific/Honolulu",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Caracas",
  "America/Sao_Paulo",
  "America/Noronha",
  "Atlantic/Azores",
  "Europe/London",
  "Europe/Paris",
  "Africa/Cairo",
  "Africa/Nairobi",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Brisbane",
  "Pacific/Noumea",
  "Pacific/Fiji",
] as const

export const DEGREES_PER_HOUR = 15

export const DIAL_HOURS = Array.from({ length: 24 }, (_, hour) => hour)

export const DIAL_LABEL_CLEARANCE_HOURS = 0.9

export const DIAL_DRAG_THRESHOLD_DEGREES = 0.6

export const NIGHT_START_HOUR = 18.5

export const NIGHT_END_HOUR = 5.5

export const TIME_ZONE_RESULT_LIMIT = 60
