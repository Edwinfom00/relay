import { z } from "zod"
import { momentSchema } from "@/modules/inbox/validators/moment"

export const scheduledMailIdSchema = z.object({ id: z.uuid() })

export const rescheduleMailSchema = scheduledMailIdSchema.extend({
  moment: momentSchema,
})

export type RescheduleMailValues = z.infer<typeof rescheduleMailSchema>
