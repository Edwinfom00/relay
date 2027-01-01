import { z } from "zod"
import { READ_MAILS_MAX } from "@/modules/inbox/constants/reading"
import { mailIdSchema } from "@/modules/inbox/validators/read-mail"

export const markReadSchema = z.object({
  messageIds: z.array(mailIdSchema).min(1).max(READ_MAILS_MAX),
})

export type MarkReadValues = z.infer<typeof markReadSchema>
