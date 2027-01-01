import { z } from "zod"
import { CONVERSATION_IDS_MAX } from "@/modules/inbox/constants/reading"

const ID_MAX_LENGTH = 128

export const mailIdSchema = z.string().min(1).max(ID_MAX_LENGTH)

export const readConversationSchema = z
  .array(mailIdSchema)
  .min(1)
  .max(CONVERSATION_IDS_MAX)

export const readMailSchema = z.object({ messageId: mailIdSchema })

export const readMailFileSchema = readMailSchema.extend({
  partId: z.string().regex(/^(?:root|\d+(?:\.\d+)*)$/),
})
