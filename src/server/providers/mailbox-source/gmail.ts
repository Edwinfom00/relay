import "server-only"
import { z } from "zod"
import {
  findGmailPart,
  gmailMessageSchema,
  readGmailContent,
  readGmailMessage,
} from "./gmail-message"
import {
  commandGmail,
  hasFailed,
  requestGmail,
  unexpectedStatus,
} from "./gmail-request"
import {
  SourceRefusal,
  type MailboxSource,
  type SourceFolder,
  type SourceFolderKind,
  type SourceMessage,
  type SourceRange,
} from "./types"

const PARALLEL_READS = 8

const COUNT_PAGE_SIZE = 500

const CHANGES_PAGE_SIZE = 50

const FILE_TIMEOUT_MS = 60_000

const WEB_URL = "https://mail.google.com/mail/"

const METADATA_HEADERS = ["From", "To", "Cc", "Subject", "Message-ID"]

const SYSTEM_FOLDERS: Record<string, SourceFolderKind> = {
  INBOX: "inbox",
  SENT: "sent",
  DRAFT: "drafts",
  IMPORTANT: "important",
}

const CATEGORY_PREFIX = "CATEGORY_"

const profileSchema = z.object({ historyId: z.string() })

const labelsSchema = z.object({
  labels: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        type: z.string().optional(),
      })
    )
    .default([]),
})

const listSchema = z.object({
  messages: z.array(z.object({ id: z.string() })).default([]),
  nextPageToken: z.string().optional(),
})

const fileSchema = z.object({ data: z.string() })

const historySchema = z.object({
  history: z
    .array(
      z.object({
        id: z.string(),
        messages: z.array(z.object({ id: z.string() })).default([]),
      })
    )
    .default([]),
  nextPageToken: z.string().optional(),
  historyId: z.string(),
})

function toQuery(range: SourceRange) {
  const [operator, date] =
    "after" in range ? ["after", range.after] : ["before", range.before]
  return `${operator}:${Math.floor(date.getTime() / 1_000)} -in:chats`
}

function folderKind(id: string, type?: string): SourceFolderKind | undefined {
  if (id.startsWith(CATEGORY_PREFIX)) return "category"
  return SYSTEM_FOLDERS[id] ?? (type === "user" ? "custom" : undefined)
}

async function listPage(
  accessToken: string,
  range: SourceRange,
  pageToken: string | null,
  limit: number
) {
  const query: [string, string][] = [
    ["q", toQuery(range)],
    ["maxResults", String(limit)],
  ]
  if (pageToken) query.push(["pageToken", pageToken])

  const page = await requestGmail(accessToken, "messages", query, listSchema)
  if (!hasFailed(page)) return page
  if (page.failedStatus === 400 && pageToken) {
    throw new SourceRefusal("page-expired")
  }
  throw unexpectedStatus(page.failedStatus)
}

async function requestMessage(
  accessToken: string,
  id: string,
  hasContent: boolean
) {
  const query: [string, string][] = hasContent
    ? [["format", "full"]]
    : [
        ["format", "metadata"],
        ...METADATA_HEADERS.map((header): [string, string] => [
          "metadataHeaders",
          header,
        ]),
      ]
  const message = await requestGmail(
    accessToken,
    `messages/${id}`,
    query,
    gmailMessageSchema
  )
  if (!hasFailed(message)) return message
  if (message.failedStatus === 404) return undefined
  throw unexpectedStatus(message.failedStatus)
}

async function readMessage(
  accessToken: string,
  id: string,
  hasContent: boolean
) {
  const message = await requestMessage(accessToken, id, hasContent)
  return message && readGmailMessage(message, hasContent)
}

async function readFileData(
  accessToken: string,
  messageId: string,
  attachmentId: string
) {
  const file = await requestGmail(
    accessToken,
    `messages/${messageId}/attachments/${attachmentId}`,
    [],
    fileSchema,
    FILE_TIMEOUT_MS
  )
  if (!hasFailed(file)) return file.data
  if (file.failedStatus === 404) return undefined
  throw unexpectedStatus(file.failedStatus)
}

export const gmail: MailboxSource = {
  readCursor: async (accessToken) => {
    const profile = await requestGmail(
      accessToken,
      "profile",
      [],
      profileSchema
    )
    if (hasFailed(profile)) throw unexpectedStatus(profile.failedStatus)
    return profile.historyId
  },
  listFolders: async (accessToken) => {
    const result = await requestGmail(accessToken, "labels", [], labelsSchema)
    if (hasFailed(result)) throw unexpectedStatus(result.failedStatus)
    return result.labels.flatMap(({ id, name, type }): SourceFolder[] => {
      const kind = folderKind(id, type)
      return kind ? [{ id, kind, name }] : []
    })
  },
  countMessages: async (accessToken, range) => {
    let count = 0
    let pageToken: string | null = null
    do {
      const page: z.infer<typeof listSchema> = await listPage(
        accessToken,
        range,
        pageToken,
        COUNT_PAGE_SIZE
      )
      count += page.messages.length
      pageToken = page.nextPageToken ?? null
    } while (pageToken)
    return count
  },
  listMessages: async (accessToken, { range, pageToken, limit }) => {
    const page = await listPage(accessToken, range, pageToken, limit)
    return {
      ids: page.messages.map(({ id }) => id),
      nextPageToken: page.nextPageToken ?? null,
    }
  },
  readMessages: async (accessToken, ids, detail) => {
    const messages: SourceMessage[] = []
    for (let start = 0; start < ids.length; start += PARALLEL_READS) {
      const batch = await Promise.all(
        ids
          .slice(start, start + PARALLEL_READS)
          .map((id) => readMessage(accessToken, id, detail === "full"))
      )
      messages.push(...batch.filter((message) => message !== undefined))
    }
    return messages
  },
  readContent: async (accessToken, messageId) => {
    const message = await requestMessage(accessToken, messageId, true)
    return message && readGmailContent(message)
  },
  readFile: async (accessToken, messageId, partId) => {
    const message = await requestMessage(accessToken, messageId, true)
    const part = message && findGmailPart(message, partId)
    if (!part) return undefined

    const { data: attached, attachmentId } = part.body
    const data =
      attached ??
      (attachmentId &&
        (await readFileData(accessToken, messageId, attachmentId)))
    if (data === undefined) return undefined
    return {
      name: part.filename,
      mimeType: part.mimeType,
      data: new Uint8Array(Buffer.from(data, "base64url")),
    }
  },
  markRead: (accessToken, messageIds) =>
    commandGmail(accessToken, "messages/batchModify", {
      ids: messageIds,
      removeLabelIds: ["UNREAD"],
    }),
  webUrl: (address, threadId) => {
    const url = new URL(WEB_URL)
    url.searchParams.set("authuser", address)
    url.hash = `all/${threadId}`
    return url.toString()
  },
  listChanges: async (accessToken, cursor) => {
    const page = await requestGmail(
      accessToken,
      "history",
      [
        ["startHistoryId", cursor],
        ["maxResults", String(CHANGES_PAGE_SIZE)],
      ],
      historySchema
    )
    if (hasFailed(page)) {
      if (page.failedStatus === 404) throw new SourceRefusal("cursor-expired")
      throw unexpectedStatus(page.failedStatus)
    }

    const ids = page.history.flatMap(({ messages }) =>
      messages.map(({ id }) => id)
    )
    const lastRecord = page.history.at(-1)
    const hasMore = !!page.nextPageToken && !!lastRecord
    return {
      changedIds: [...new Set(ids)],
      cursor: hasMore ? lastRecord.id : page.historyId,
      hasMore,
    }
  },
}
