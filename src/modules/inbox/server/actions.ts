"use server"

import { refresh } from "next/cache"
import { errorCode } from "@/lib/error-code"
import { requireVerifiedSession } from "@/lib/session"
import {
  checkMailboxNow,
  discardReplyDraft,
  saveReplyDraft,
} from "@/modules/email/server"
import type { InboxActionResult, MailCheck } from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import {
  discardReplyDraftSchema,
  saveReplyDraftSchema,
} from "@/modules/inbox/validators/reply-draft"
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

export async function saveReplyDraftAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = saveReplyDraftSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotSaved }
  }

  try {
    const { userId, mailboxes } = await getReader()
    const { messageId, ...content } = parsed.data
    const saved = await saveReplyDraft(
      { userId, mailboxIds: mailboxes.map(({ id }) => id) },
      messageId,
      content
    )
    if (!saved) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotSaved }
    }
    if (saved.isNew) refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Draft was not saved", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotSaved }
  }
}

export async function discardReplyDraftAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = discardReplyDraftSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotDiscarded }
  }

  try {
    await discardReplyDraft(user.id, parsed.data.messageId)
    refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Draft was not discarded", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotDiscarded }
  }
}
