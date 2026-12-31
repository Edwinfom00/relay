import { z } from "zod"

const DRAFT_KEY = "relay-mailbox-draft"

const mailboxDraftSchema = z.object({
  mailAddress: z.string(),
  name: z.string(),
  importsOlderMail: z.boolean(),
})

type MailboxDraft = z.infer<typeof mailboxDraftSchema>

export function saveMailboxDraft(draft: MailboxDraft) {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    return
  }
}

export function takeMailboxDraft() {
  try {
    const saved = window.sessionStorage.getItem(DRAFT_KEY)
    window.sessionStorage.removeItem(DRAFT_KEY)
    return mailboxDraftSchema.safeParse(JSON.parse(saved ?? "null")).data
  } catch {
    return undefined
  }
}
