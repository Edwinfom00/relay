import { z } from "zod"
import { readMailSchema } from "@/modules/inbox/validators/read-mail"
import { syncMailboxSchema } from "@/modules/inbox/validators/sync-mailbox"

export const reconnectMailboxSchema = z.union([
  readMailSchema,
  syncMailboxSchema,
])

export type ReconnectMailboxValues = z.infer<typeof reconnectMailboxSchema>
