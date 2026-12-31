import { z } from "zod"

export const syncMailboxSchema = z.object({ mailboxId: z.string().min(1) })

export type SyncMailboxValues = z.infer<typeof syncMailboxSchema>
