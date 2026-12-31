import { z } from "zod"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import {
  REPLY_BODY_MAX_LENGTH,
  REPLY_RECIPIENTS_MAX,
  REPLY_SUBJECT_MAX_LENGTH,
} from "@/modules/inbox/constants/reading"

const recipientsSchema = z
  .array(z.email(INBOX_ERROR_MESSAGES.recipientInvalid))
  .max(REPLY_RECIPIENTS_MAX, INBOX_ERROR_MESSAGES.recipientsTooMany)

export const composeReplySchema = z
  .object({
    to: recipientsSchema,
    cc: recipientsSchema,
    bcc: recipientsSchema,
    subject: z
      .string()
      .trim()
      .max(REPLY_SUBJECT_MAX_LENGTH, INBOX_ERROR_MESSAGES.subjectTooLong),
    html: z.string(),
    text: z
      .string()
      .max(REPLY_BODY_MAX_LENGTH, INBOX_ERROR_MESSAGES.replyTooLong),
    isEmpty: z.boolean(),
    quotesOriginal: z.boolean(),
  })
  .refine(({ to, cc, bcc }) => to.length + cc.length + bcc.length > 0, {
    path: ["to"],
    error: INBOX_ERROR_MESSAGES.recipientMissing,
  })

export const writtenReplySchema = composeReplySchema.refine(
  ({ isEmpty }) => !isEmpty,
  { path: ["text"], error: INBOX_ERROR_MESSAGES.replyEmpty }
)

export type ComposeReplyValues = z.infer<typeof composeReplySchema>
