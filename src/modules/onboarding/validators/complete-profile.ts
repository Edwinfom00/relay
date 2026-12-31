import { z } from "zod"
import { insertUserPreferenceSchema } from "@/db/preferences-schema"
import { isTimeZone } from "@/lib/time-zone"
import {
  ONBOARDING_VALIDATION_MESSAGES,
  PROFILE_NAME_MAX_LENGTH,
} from "@/modules/onboarding/constants/steps"

const timeZoneFields = insertUserPreferenceSchema.pick({ timeZone: true })

export const completeProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, ONBOARDING_VALIDATION_MESSAGES.nameRequired)
    .max(PROFILE_NAME_MAX_LENGTH, ONBOARDING_VALIDATION_MESSAGES.nameTooLong),
  timeZone: timeZoneFields.shape.timeZone.refine(
    isTimeZone,
    ONBOARDING_VALIDATION_MESSAGES.timeZoneInvalid
  ),
})

export type CompleteProfileValues = z.infer<typeof completeProfileSchema>
