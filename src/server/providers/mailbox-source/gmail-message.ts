import "server-only"
import { convert } from "html-to-text"
import addressparser from "nodemailer/lib/addressparser"
import { z } from "zod"
import type {
  SourceAttachment,
  SourceContact,
  SourceContent,
  SourceMessage,
} from "./types"

const headerSchema = z.object({ name: z.string(), value: z.string() })

const partSchema = z.object({
  partId: z.string().default(""),
  mimeType: z.string().default(""),
  filename: z.string().default(""),
  headers: z.array(headerSchema).default([]),
  body: z
    .object({
      size: z.number().default(0),
      data: z.string().optional(),
      attachmentId: z.string().optional(),
    })
    .default({ size: 0 }),
  get parts(): z.ZodOptional<z.ZodArray<typeof partSchema>> {
    return z.array(partSchema).optional()
  },
})

export const gmailMessageSchema = z.object({
  id: z.string(),
  threadId: z.string(),
  labelIds: z.array(z.string()).default([]),
  snippet: z.string().default(""),
  internalDate: z.string(),
  payload: partSchema.optional(),
})

type GmailPart = z.infer<typeof partSchema>

export type GmailMessage = z.infer<typeof gmailMessageSchema>

const TEXT_BODY_MAX_LENGTH = 500_000

const BULK_HEADERS = ["list-unsubscribe", "list-id", "feedback-id"]

const BULK_PRECEDENCES = ["bulk", "list", "junk"]

const DISCARDED_LABELS = ["SPAM", "TRASH"]

function toStorableText(text: string) {
  return text.replaceAll("\u0000", "")
}

function toPlainText(html: string) {
  return convert(html, {
    wordwrap: false,
    selectors: [
      { selector: "img", format: "skip" },
      { selector: "a", options: { ignoreHref: true } },
    ],
  })
}

function listParts(part: GmailPart): GmailPart[] {
  return [part, ...(part.parts ?? []).flatMap(listParts)]
}

function readHeader(part: GmailPart | undefined, name: string) {
  const header = part?.headers.find(
    (candidate) => candidate.name.toLowerCase() === name
  )
  return toStorableText(header?.value ?? "").trim()
}

function readContacts(value: string): SourceContact[] {
  return addressparser(value, { flatten: true })
    .filter(({ address }) => address)
    .map(({ name, address }) => ({ name, address: address.toLowerCase() }))
}

function isSentInBulk(payload: GmailPart | undefined) {
  const automation = readHeader(payload, "auto-submitted").toLowerCase()
  return (
    BULK_HEADERS.some((name) => readHeader(payload, name)) ||
    BULK_PRECEDENCES.includes(readHeader(payload, "precedence").toLowerCase()) ||
    (automation !== "" && automation !== "no")
  )
}

function readText(parts: GmailPart[], mimeType: string) {
  return parts
    .filter((part) => part.mimeType === mimeType && !part.filename)
    .map(({ body }) => Buffer.from(body.data ?? "", "base64url").toString())
    .join("\n")
}

function readTextBody(parts: GmailPart[]) {
  const text =
    readText(parts, "text/plain") || toPlainText(readText(parts, "text/html"))
  return toStorableText(text).trim().slice(0, TEXT_BODY_MAX_LENGTH)
}

function readAttachments(parts: GmailPart[]): SourceAttachment[] {
  return parts
    .filter(({ filename }) => filename)
    .map((part) => ({
      partId: part.partId,
      name: toStorableText(part.filename),
      mimeType: part.mimeType,
      size: part.body.size,
      isInline: readHeader(part, "content-disposition")
        .toLowerCase()
        .startsWith("inline"),
    }))
}

function readContentId(part: GmailPart) {
  return readHeader(part, "content-id").replace(/^<|>$/g, "") || null
}

export function readGmailContent({ payload }: GmailMessage): SourceContent {
  const parts = payload ? listParts(payload) : []
  return {
    html: toStorableText(readText(parts, "text/html")) || null,
    text: readTextBody(parts),
    parts: parts
      .map((part) => ({
        partId: part.partId,
        name: toStorableText(part.filename),
        mimeType: part.mimeType,
        size: part.body.size,
        contentId: readContentId(part),
      }))
      .filter(({ name, contentId, mimeType }) =>
        name ? true : !!contentId && mimeType.startsWith("image/")
      ),
  }
}

export function findGmailPart({ payload }: GmailMessage, partId: string) {
  return payload && listParts(payload).find((part) => part.partId === partId)
}

export function readGmailMessage(
  message: GmailMessage,
  hasContent: boolean
): SourceMessage {
  const { payload, labelIds } = message
  const parts = payload ? listParts(payload) : []
  const [sender] = readContacts(readHeader(payload, "from"))

  return {
    id: message.id,
    threadId: message.threadId,
    internetMessageId: readHeader(payload, "message-id") || null,
    subject: readHeader(payload, "subject"),
    snippet: toStorableText(toPlainText(message.snippet)),
    sender: sender ?? { name: readHeader(payload, "from"), address: "" },
    recipients: {
      to: readContacts(readHeader(payload, "to")),
      cc: readContacts(readHeader(payload, "cc")),
    },
    textBody: hasContent ? readTextBody(parts) : null,
    attachments: hasContent ? readAttachments(parts) : null,
    folderIds: labelIds,
    isUnread: labelIds.includes("UNREAD"),
    isStarred: labelIds.includes("STARRED"),
    isDiscarded: DISCARDED_LABELS.some((label) => labelIds.includes(label)),
    isBulk: hasContent ? isSentInBulk(payload) : null,
    receivedAt: new Date(Number(message.internalDate)),
  }
}
