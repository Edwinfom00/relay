import { z } from "zod"
import { wakeMailSchema } from "@/modules/inbox/validators/snooze-mail"

export const replyNeedSchema = wakeMailSchema.extend({
  isNeeded: z.boolean(),
})

export type ReplyNeedValues = z.infer<typeof replyNeedSchema>
