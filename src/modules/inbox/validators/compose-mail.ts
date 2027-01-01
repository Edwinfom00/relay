import { z } from "zod"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import {
  hasRecipient,
  letterSchema,
  RECIPIENT_MISSING,
} from "@/modules/inbox/validators/compose-reply"
import { saveMailDraftSchema } from "@/modules/inbox/validators/mail-draft"

const MAILBOX_ID_MAX_LENGTH = 128

export const composeMailSchema = letterSchema
  .extend({
    mailboxId: z
      .string()
      .min(1, INBOX_ERROR_MESSAGES.sendNotAllowed)
      .max(MAILBOX_ID_MAX_LENGTH),
    hasFiles: z.boolean(),
  })
  .refine(hasRecipient, RECIPIENT_MISSING)
  .refine(({ isEmpty, hasFiles }) => !isEmpty || hasFiles, {
    path: ["text"],
    error: INBOX_ERROR_MESSAGES.replyEmpty,
  })

export const sendMailSchema = z.object({
  draftId: saveMailDraftSchema.shape.id,
  values: composeMailSchema,
})

export type ComposeMailValues = z.infer<typeof composeMailSchema>

export type SendMailValues = z.infer<typeof sendMailSchema>
