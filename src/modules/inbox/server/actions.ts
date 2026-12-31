"use server"

import { errorCode } from "@/lib/error-code"
import { requireVerifiedSession } from "@/lib/session"
import { checkMailboxNow } from "@/modules/email/server"
import type { InboxActionResult, MailCheck } from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { syncMailboxSchema } from "@/modules/inbox/validators/sync-mailbox"
import { getReader } from "./queries"

export async function syncMailboxAction(
  input: unknown
): Promise<InboxActionResult<MailCheck>> {
  await requireVerifiedSession()
  const parsed = syncMailboxSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.syncFailed }
  }

  try {
    const { mailboxes } = await getReader()
    const mailbox = mailboxes.find(({ id }) => id === parsed.data.mailboxId)
    if (!mailbox) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.syncFailed }
    }
    return { ok: true, data: await checkMailboxNow(mailbox.id) }
  } catch (error) {
    console.error("[inbox] Mail was not synchronized", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.syncFailed }
  }
}
