import "server-only"
import { quoteMail } from "@/lib/mail-reply"
import {
  readMailContent,
  readMailFile,
  type MailToSend,
} from "@/modules/email/server"
import { REPLY_SIZE_MAX_BYTES } from "@/modules/inbox/constants/reading"
import type { SendReplyValues } from "@/modules/inbox/validators/send-reply"
import { toSendableHtml } from "./mail-html"

type Attachment = MailToSend["attachments"][number]

type OutgoingMail =
  | { status: "ready"; html: string; attachments: Attachment[] }
  | { status: "too-large" }

type OutgoingReply =
  | OutgoingMail
  | { status: "original-missing" }

const EMPTY_PARAGRAPH = /<p([^>]*)><\/p>/g

async function readUpload(file: File): Promise<Attachment> {
  return {
    name: file.name,
    mimeType: file.type || "application/octet-stream",
    data: new Uint8Array(await file.arrayBuffer()),
  }
}

function toLetterHtml(html: string) {
  return toSendableHtml(html).html.replace(EMPTY_PARAGRAPH, "<p$1><br></p>")
}

export async function prepareMail(html: string, files: File[]) {
  return checkSize(
    toLetterHtml(html),
    await Promise.all(files.map(readUpload))
  )
}

export async function prepareReply(
  mailboxIds: string[],
  { messageId, mode, quoteIntro, forwardedPartIds, values }: SendReplyValues,
  files: File[]
): Promise<OutgoingReply> {
  const written = toLetterHtml(values.html)
  const uploads = await Promise.all(files.map(readUpload))
  const isForward = mode === "forward"
  if (!isForward && !values.quotesOriginal) {
    return checkSize(written, uploads)
  }

  const original = await readMailContent(mailboxIds, messageId)
  if (!original) return { status: "original-missing" }

  const quoted = original.html ? toSendableHtml(original.html) : undefined
  const parts = original.parts.flatMap(({ partId, contentId }) => {
    if (contentId && quoted?.contentIds.has(contentId.toLowerCase())) {
      return [{ partId, contentId }]
    }
    return isForward && forwardedPartIds.includes(partId) ? [{ partId }] : []
  })
  const copied = await Promise.all(
    parts.map(async ({ partId, ...embedding }) => {
      const file = await readMailFile(mailboxIds, messageId, partId)
      return file && { ...file, ...embedding }
    })
  )
  const found = copied.filter((file) => file !== undefined)
  const hasEveryForwardedFile =
    !isForward ||
    forwardedPartIds.every((id) => parts.some(({ partId }) => partId === id))
  if (found.length < copied.length || !hasEveryForwardedFile) {
    return { status: "original-missing" }
  }

  const quote = quoteMail({
    intro: quoteIntro,
    html: quoted?.html ?? null,
    text: original.text,
  })
  return checkSize(`${written}${quote}`, [...uploads, ...found])
}

function checkSize(html: string, attachments: Attachment[]): OutgoingMail {
  const size = attachments.reduce(
    (total, { data }) => total + data.length,
    Buffer.byteLength(html)
  )
  return size > REPLY_SIZE_MAX_BYTES
    ? { status: "too-large" }
    : { status: "ready", html, attachments }
}
