import { z } from "zod"
import {
  FORWARDED_FILES_MAX,
  QUOTE_INTRO_MAX_LENGTH,
} from "@/modules/inbox/constants/reading"
import {
  composeReplySchema,
  writtenReplySchema,
} from "@/modules/inbox/validators/compose-reply"
import { mailIdSchema } from "@/modules/inbox/validators/read-mail"

const PART_ID_MAX_LENGTH = 64

const answerSchema = z.object({
  messageId: mailIdSchema,
  quoteIntro: z.string().max(QUOTE_INTRO_MAX_LENGTH),
  forwardedPartIds: z
    .array(z.string().max(PART_ID_MAX_LENGTH))
    .max(FORWARDED_FILES_MAX),
})

export const sendReplySchema = z.discriminatedUnion("mode", [
  answerSchema.extend({
    mode: z.enum(["reply", "replyAll"]),
    values: writtenReplySchema,
  }),
  answerSchema.extend({
    mode: z.literal("forward"),
    values: composeReplySchema,
  }),
])

export const replyFilesSchema = z.array(z.instanceof(File))

export type SendReplyValues = z.infer<typeof sendReplySchema>
