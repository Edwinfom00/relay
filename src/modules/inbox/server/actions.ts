"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { after } from "next/server"
import { addDays } from "date-fns"
import type { z } from "zod"
import { errorCode } from "@/lib/error-code"
import { MOMENT_DAYS_MAX, toInstant, type LocalMoment } from "@/lib/local-moment"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import { getMailbox, type MailboxActor } from "@/modules/accounts/server"
import {
  addFavoriteContact,
  checkMailboxNow,
  createRelayFolder,
  decideReplies,
  deleteRelayFolder,
  discardMailDraft,
  discardReplyDraft,
  discardScheduledMail,
  findMailboxOfMail,
  markMailRead,
  removeFavoriteContact,
  rescheduleMail,
  returnToDrafts,
  saveMailDraft,
  saveReplyDraft,
  scheduleMail,
  sendMailboxMail,
  sendScheduledMailNow,
  snoozeThreads,
  updateRelayFolder,
  wakeThreads,
  type ReadMarking,
} from "@/modules/email/server"
import type {
  InboxActionResult,
  MailCheck,
  ReturnedDraft,
} from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES, SEND_REFUSALS } from "@/modules/inbox/constants"
import { sendMailSchema } from "@/modules/inbox/validators/compose-mail"
import { favoriteContactSchema } from "@/modules/inbox/validators/favorite-contact"
import {
  mailDraftIdSchema,
  saveMailDraftSchema,
} from "@/modules/inbox/validators/mail-draft"
import { markReadSchema } from "@/modules/inbox/validators/mark-read"
import { momentSchema } from "@/modules/inbox/validators/moment"
import { reconnectMailboxSchema } from "@/modules/inbox/validators/reconnect-mailbox"
import {
  deleteRelayFolderSchema,
  saveRelayFolderSchema,
} from "@/modules/inbox/validators/relay-folder"
import {
  discardReplyDraftSchema,
  saveReplyDraftSchema,
} from "@/modules/inbox/validators/reply-draft"
import { replyNeedSchema } from "@/modules/inbox/validators/reply-need"
import {
  replyFilesSchema,
  sendReplySchema,
} from "@/modules/inbox/validators/send-reply"
import {
  rescheduleMailSchema,
  scheduledMailIdSchema,
} from "@/modules/inbox/validators/scheduled-mail"
import {
  snoozeMailSchema,
  wakeMailSchema,
} from "@/modules/inbox/validators/snooze-mail"
import { syncMailboxSchema } from "@/modules/inbox/validators/sync-mailbox"
import { prepareAuthorization } from "@/modules/onboarding/server"
import { prepareMail, prepareReply } from "./outgoing-reply"
import { getReader } from "./queries"

function readLetter<TLetter>(input: unknown, schema: z.ZodType<TLetter>) {
  if (!(input instanceof FormData)) return undefined
  const letter = input.get("letter")
  const files = replyFilesSchema.safeParse(input.getAll("files"))
  if (typeof letter !== "string" || !files.success) return undefined
  try {
    const parsed = schema.safeParse(JSON.parse(letter))
    return parsed.data && { letter: parsed.data, files: files.data }
  } catch {
    return undefined
  }
}

function readMoment(moment: LocalMoment) {
  const instant = toInstant(moment)
  const now = new Date()
  if (instant <= now) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.momentPast } as const
  }
  if (instant > addDays(now, MOMENT_DAYS_MAX + 1)) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.momentTooFar } as const
  }
  return { ok: true, instant } as const
}

function readSchedule(input: unknown) {
  const text = input instanceof FormData ? input.get("moment") : undefined
  if (typeof text !== "string") return undefined
  try {
    return momentSchema.safeParse(JSON.parse(text)).data
  } catch {
    return undefined
  }
}

async function getOwner() {
  const { userId, mailboxes } = await getReader()
  return { userId, mailboxIds: mailboxes.map(({ id }) => id) }
}

async function discardSentDraft(discard: () => Promise<void>) {
  try {
    await discard()
  } catch (error) {
    console.error("[inbox] Sent draft was not removed", errorCode(error))
  }
}

async function copySentMail(mailboxId: string) {
  try {
    await checkMailboxNow(mailboxId)
  } catch (error) {
    console.warn("[inbox] Sent mail was not copied yet", errorCode(error))
  }
}

export async function sendReplyAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = readLetter(input, sendReplySchema)
  if (!parsed) return { ok: false, message: INBOX_ERROR_MESSAGES.sendFailed }

  const { letter: reply, files } = parsed
  try {
    const { mailboxes } = await getReader()
    const mailboxIds = mailboxes.map(({ id }) => id)
    const mailboxId = await findMailboxOfMail(mailboxIds, reply.messageId)
    if (!mailboxId) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.sendNotAllowed }
    }

    const prepared = await prepareReply(mailboxIds, reply, files)
    if (prepared.status === "original-missing") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.originalMissing }
    }
    if (prepared.status === "too-large") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.sendTooLarge }
    }

    const { to, cc, bcc, subject } = reply.values
    const result = await sendMailboxMail(
      { userId: user.id, name: user.name },
      {
        mailboxId,
        answeredId: reply.mode === "forward" ? undefined : reply.messageId,
        to,
        cc,
        bcc,
        subject,
        html: prepared.html,
        attachments: prepared.attachments,
      }
    )
    if (result.status === "refused") {
      return { ok: false, message: SEND_REFUSALS[result.reason] }
    }

    await discardSentDraft(() => discardReplyDraft(user.id, reply.messageId))
    after(() => copySentMail(mailboxId))
    refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Reply was not sent", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.sendFailed }
  }
}

export async function sendMailAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = readLetter(input, sendMailSchema)
  if (!parsed) return { ok: false, message: INBOX_ERROR_MESSAGES.sendFailed }

  const { letter, files } = parsed
  const { mailboxId, to, cc, bcc, subject, html } = letter.values
  try {
    const prepared = await prepareMail(html, files)
    if (prepared.status === "too-large") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.sendTooLarge }
    }

    const result = await sendMailboxMail(
      { userId: user.id, name: user.name },
      {
        mailboxId,
        to,
        cc,
        bcc,
        subject,
        html: prepared.html,
        attachments: prepared.attachments,
      }
    )
    if (result.status === "refused") {
      return { ok: false, message: SEND_REFUSALS[result.reason] }
    }

    await discardSentDraft(() => discardMailDraft(user.id, letter.draftId))
    after(() => copySentMail(mailboxId))
    refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Mail was not sent", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.sendFailed }
  }
}

export async function saveMailDraftAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = saveMailDraftSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotSaved }
  }

  try {
    const { id, ...draft } = parsed.data
    const saved = await saveMailDraft(user.id, id, draft)
    if (!saved) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotSaved }
    }
    if (saved.isNew) refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Mail draft was not saved", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotSaved }
  }
}

export async function discardMailDraftAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = mailDraftIdSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotDiscarded }
  }

  try {
    await discardMailDraft(user.id, parsed.data.id)
    refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Mail draft was not discarded", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.draftNotDiscarded }
  }
}

export async function setFavoriteContactAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = favoriteContactSchema.safeParse(input)
  const refusal = {
    ok: false,
    message: INBOX_ERROR_MESSAGES.favoriteNotSaved,
  } as const
  if (!parsed.success) return refusal

  try {
    const { userId, workspace } = await getReader()
    if (!workspace) return refusal
    const { address, name, isFavorite } = parsed.data
    const owner: MailboxActor = { userId, workspaceId: workspace.id }
    if (isFavorite) await addFavoriteContact(owner, { address, name })
    else await removeFavoriteContact(owner, address)
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Favorite was not saved", errorCode(error))
    return refusal
  }
}

export async function markMailReadAction(
  input: unknown
): Promise<InboxActionResult<ReadMarking>> {
  await requireVerifiedSession()
  const parsed = markReadSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.markReadFailed }
  }

  try {
    const { userId, mailboxes } = await getReader()
    const marking = await markMailRead(
      { userId, mailboxIds: mailboxes.map(({ id }) => id) },
      parsed.data.messageIds
    )
    if (marking === "marked") refresh()
    return { ok: true, data: marking }
  } catch (error) {
    console.warn("[inbox] Mail was not marked as read", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.markReadFailed }
  }
}

export async function reconnectMailboxAction(
  input: unknown
): Promise<InboxActionResult<string>> {
  const { user, session } = await requireVerifiedSession()
  const parsed = reconnectMailboxSchema.safeParse(input)
  const workspaceId = session.activeOrganizationId
  const refusal = {
    ok: false,
    message: INBOX_ERROR_MESSAGES.reconnectFailed,
  } as const
  if (!parsed.success || !workspaceId) return refusal

  try {
    const mailboxId =
      "mailboxId" in parsed.data
        ? parsed.data.mailboxId
        : await findMailboxOfMail(
            (await getReader()).mailboxes.map(({ id }) => id),
            parsed.data.messageId
          )
    const mailbox =
      mailboxId &&
      (await getMailbox({ userId: user.id, workspaceId }, mailboxId))
    if (!mailbox) return refusal

    const { address, provider, name, importsOlderMail } = mailbox
    const url = await prepareAuthorization(
      { address, provider },
      { workspaceId, name, importsOlderMail }
    )
    return url ? { ok: true, data: url } : refusal
  } catch (error) {
    console.error("[inbox] Mailbox was not reconnected", errorCode(error))
    return refusal
  }
}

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

export async function saveRelayFolderAction(
  input: unknown
): Promise<InboxActionResult<string>> {
  await requireVerifiedSession()
  const parsed = saveRelayFolderSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.folderNotSaved }
  }

  const { folderId, values } = parsed.data
  const { mailboxId, rules, ...folder } = values
  try {
    const { userId, workspace, mailboxes } = await getReader()
    const isReadable = mailboxes.some(({ id }) => id === mailboxId)
    if (!workspace || (mailboxId && !isReadable)) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.folderNotSaved }
    }

    const actor = { userId, workspaceId: workspace.id }
    const content = {
      ...folder,
      mailboxId: mailboxId || null,
      rules: rules.filter(({ value }) => value),
    }
    const saved = folderId
      ? await updateRelayFolder(actor, folderId, content)
      : await createRelayFolder(actor, content)
    if (saved.status !== "saved") {
      return {
        ok: false,
        message:
          saved.status === "too-many"
            ? INBOX_ERROR_MESSAGES.foldersTooMany
            : INBOX_ERROR_MESSAGES.folderNotSaved,
      }
    }
    refresh()
    return { ok: true, data: saved.folderId }
  } catch (error) {
    console.error("[inbox] Folder was not saved", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.folderNotSaved }
  }
}

export async function deleteRelayFolderAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user, session } = await requireVerifiedSession()
  const workspaceId = session.activeOrganizationId
  const parsed = deleteRelayFolderSchema.safeParse(input)
  if (!parsed.success || !workspaceId) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.folderNotDeleted }
  }

  try {
    await deleteRelayFolder(
      { userId: user.id, workspaceId },
      parsed.data.folderId
    )
  } catch (error) {
    console.error("[inbox] Folder was not deleted", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.folderNotDeleted }
  }

  refresh()
  if (parsed.data.isShown) redirect(MAIL_SECTION_ROUTES.inbox)
  return { ok: true, data: undefined }
}

export async function snoozeMailAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = snoozeMailSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.snoozeFailed }
  }

  const { mails, moment } = parsed.data
  const wake = readMoment(moment)
  if (!wake.ok) return wake
  try {
    const snoozed = await snoozeThreads(await getOwner(), mails, wake.instant)
    if (snoozed === 0) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.snoozeOutsideInbox }
    }
    refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Mail was not snoozed", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.snoozeFailed }
  }
}

export async function wakeMailAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = wakeMailSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.wakeFailed }
  }

  try {
    await wakeThreads(await getOwner(), parsed.data.mails)
    refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Mail was not woken", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.wakeFailed }
  }
}

export async function decideReplyAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = replyNeedSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.replyNeedFailed }
  }

  const { mails, isNeeded } = parsed.data
  try {
    const decided = await decideReplies(await getOwner(), mails, isNeeded)
    if (decided === 0) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.replyNeedFailed }
    }
    refresh()
    return { ok: true, data: undefined }
  } catch (error) {
    console.error("[inbox] Reply need was not saved", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.replyNeedFailed }
  }
}

function toScheduleResult(
  result: Awaited<ReturnType<typeof scheduleMail>>
): InboxActionResult {
  if (result.status === "refused") {
    return { ok: false, message: SEND_REFUSALS[result.reason] }
  }
  if (result.status === "too-many") {
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledTooMany }
  }
  refresh()
  return { ok: true, data: undefined }
}

export async function scheduleMailAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = readLetter(input, sendMailSchema)
  const moment = readSchedule(input)
  if (!parsed || !moment) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduleFailed }
  }

  const departure = readMoment(moment)
  if (!departure.ok) return departure
  const { draftId, values } = parsed.letter
  const { mailboxId, to, cc, bcc, subject, html } = values
  try {
    const prepared = await prepareMail(html, parsed.files)
    if (prepared.status === "too-large") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.sendTooLarge }
    }
    return toScheduleResult(
      await scheduleMail(
        user.id,
        {
          id: draftId,
          mailboxId,
          to,
          cc,
          bcc,
          subject,
          html,
          quotesOriginal: false,
          outgoingHtml: prepared.html,
          attachments: prepared.attachments,
        },
        { ...moment, sendsAt: departure.instant }
      )
    )
  } catch (error) {
    console.error("[inbox] Mail was not scheduled", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduleFailed }
  }
}

export async function scheduleReplyAction(
  input: unknown
): Promise<InboxActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = readLetter(input, sendReplySchema)
  const moment = readSchedule(input)
  if (!parsed || !moment) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduleFailed }
  }

  const departure = readMoment(moment)
  if (!departure.ok) return departure
  const { letter: reply, files } = parsed
  try {
    const { mailboxIds } = await getOwner()
    const mailboxId = await findMailboxOfMail(mailboxIds, reply.messageId)
    if (!mailboxId) {
      return { ok: false, message: INBOX_ERROR_MESSAGES.sendNotAllowed }
    }

    const prepared = await prepareReply(mailboxIds, reply, files)
    if (prepared.status === "original-missing") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.originalMissing }
    }
    if (prepared.status === "too-large") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.sendTooLarge }
    }

    const { to, cc, bcc, subject, html, quotesOriginal } = reply.values
    return toScheduleResult(
      await scheduleMail(
        user.id,
        {
          id: crypto.randomUUID(),
          mailboxId,
          answeredId: reply.messageId,
          mode: reply.mode,
          to,
          cc,
          bcc,
          subject,
          html,
          quotesOriginal,
          outgoingHtml: prepared.html,
          attachments: prepared.attachments,
        },
        { ...moment, sendsAt: departure.instant }
      )
    )
  } catch (error) {
    console.error("[inbox] Reply was not scheduled", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduleFailed }
  }
}

export async function rescheduleMailAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = rescheduleMailSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledNotChanged }
  }

  const { id, moment } = parsed.data
  const departure = readMoment(moment)
  if (!departure.ok) return departure
  try {
    const isMoved = await rescheduleMail(await getOwner(), id, {
      ...moment,
      sendsAt: departure.instant,
    })
    refresh()
    return isMoved
      ? { ok: true, data: undefined }
      : { ok: false, message: INBOX_ERROR_MESSAGES.scheduledMissing }
  } catch (error) {
    console.error("[inbox] Mail was not rescheduled", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledNotChanged }
  }
}

export async function sendScheduledMailAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = scheduledMailIdSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.sendFailed }
  }

  try {
    const { userId, mailboxIds } = await getOwner()
    const result = await sendScheduledMailNow(
      userId,
      mailboxIds,
      parsed.data.id
    )
    refresh()
    if (result.status === "sent") return { ok: true, data: undefined }
    return {
      ok: false,
      message:
        result.status === "missing"
          ? INBOX_ERROR_MESSAGES.scheduledMissing
          : SEND_REFUSALS[result.reason],
    }
  } catch (error) {
    console.error("[inbox] Scheduled mail was not sent", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.sendUncertain }
  }
}

export async function returnToDraftsAction(
  input: unknown
): Promise<InboxActionResult<ReturnedDraft>> {
  await requireVerifiedSession()
  const parsed = scheduledMailIdSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledNotChanged }
  }

  try {
    const result = await returnToDrafts(await getOwner(), parsed.data.id)
    if (result.status === "draft-exists") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledDraftExists }
    }
    refresh()
    if (result.status === "missing") {
      return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledMissing }
    }
    return {
      ok: true,
      data:
        result.kind === "reply"
          ? { kind: "reply", answeredId: result.answeredId }
          : { kind: "mail", draft: result.draft },
    }
  } catch (error) {
    console.error("[inbox] Mail was not returned to drafts", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledNotChanged }
  }
}

export async function discardScheduledMailAction(
  input: unknown
): Promise<InboxActionResult> {
  await requireVerifiedSession()
  const parsed = scheduledMailIdSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledNotChanged }
  }

  try {
    const isDiscarded = await discardScheduledMail(
      await getOwner(),
      parsed.data.id
    )
    refresh()
    return isDiscarded
      ? { ok: true, data: undefined }
      : { ok: false, message: INBOX_ERROR_MESSAGES.scheduledMissing }
  } catch (error) {
    console.error("[inbox] Scheduled mail was not deleted", errorCode(error))
    return { ok: false, message: INBOX_ERROR_MESSAGES.scheduledNotChanged }
  }
}
