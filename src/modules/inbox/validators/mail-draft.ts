import type { z } from "zod"
import { insertMailDraftSchema } from "@/db/mail-draft-schema"

export const saveMailDraftSchema = insertMailDraftSchema.pick({
  id: true,
  mailboxId: true,
  to: true,
  cc: true,
  bcc: true,
  subject: true,
  html: true,
})

export const mailDraftIdSchema = saveMailDraftSchema.pick({ id: true })

export type SaveMailDraftValues = z.infer<typeof saveMailDraftSchema>
