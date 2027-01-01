import { z } from "zod"
import { SNOOZED_MAILS_MAX } from "@/modules/inbox/constants/scheduling"
import { momentSchema } from "@/modules/inbox/validators/moment"
import { mailIdSchema } from "@/modules/inbox/validators/read-mail"

const snoozedMailSchema = z.object({
  id: mailIdSchema,
  isBundle: z.boolean(),
})

export const wakeMailSchema = z.object({
  mails: z.array(snoozedMailSchema).min(1).max(SNOOZED_MAILS_MAX),
})

export const snoozeMailSchema = wakeMailSchema.extend({ moment: momentSchema })

export type WakeMailValues = z.infer<typeof wakeMailSchema>

export type SnoozeMailValues = z.infer<typeof snoozeMailSchema>
