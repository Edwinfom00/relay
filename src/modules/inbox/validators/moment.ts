import { z } from "zod"
import { LOCAL_TIME_PATTERN } from "@/lib/local-moment"
import { isTimeZone } from "@/lib/time-zone"

const TIME_ZONE_MAX_LENGTH = 64

export const momentSchema = z.object({
  localTime: z
    .string()
    .regex(LOCAL_TIME_PATTERN)
    .refine((value) => !Number.isNaN(Date.parse(`${value}:00Z`))),
  timeZone: z.string().max(TIME_ZONE_MAX_LENGTH).refine(isTimeZone),
})

export type MomentValues = z.infer<typeof momentSchema>
