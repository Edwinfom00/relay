import type { z } from "zod"
import { insertReplyDraftSchema } from "@/db/reply-draft-schema"

export const saveReplyDraftSchema = insertReplyDraftSchema.pick({
  messageId: true,
  mode: true,
  to: true,
  cc: true,
  bcc: true,
  subject: true,
  html: true,
  quotesOriginal: true,
})

export const discardReplyDraftSchema = saveReplyDraftSchema.pick({
  messageId: true,
})

export type SaveReplyDraftValues = z.infer<typeof saveReplyDraftSchema>
