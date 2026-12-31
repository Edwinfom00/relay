import "server-only"
import { errorCode } from "@/lib/error-code"
import { readPartId } from "@/lib/mail-file-url"
import { readMailFile } from "@/modules/email/server"
import { PREVIEWED_IMAGE_TYPES } from "@/modules/inbox/constants/reading"
import { readMailFileSchema } from "@/modules/inbox/validators/read-mail"
import { findReader, refuse } from "./private-response"

type MailFileContext = {
  params: Promise<{ messageId: string; partId: string }>
}

const FILE_HEADERS = {
  "Cache-Control": "private, max-age=600",
  "Content-Security-Policy": "default-src 'none'; sandbox",
  "X-Content-Type-Options": "nosniff",
}

function toDisposition(name: string, isShown: boolean) {
  const encoded = encodeURIComponent(name.toWellFormed()).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  )
  return `${isShown ? "inline" : "attachment"}; filename*=UTF-8''${encoded}`
}

export async function handleMailFileRequest(
  request: Request,
  { params }: MailFileContext
) {
  const parsed = readMailFileSchema.safeParse(await params)
  if (!parsed.success) return refuse(400)

  try {
    const reader = await findReader()
    if (!reader) return refuse(401)

    const file = await readMailFile(
      reader.mailboxes.map(({ id }) => id),
      parsed.data.messageId,
      readPartId(parsed.data.partId)
    )
    if (!file) return refuse(404)

    const mimeType = file.mimeType.toLowerCase()
    const isImage = PREVIEWED_IMAGE_TYPES.includes(mimeType)
    const isDownload = new URL(request.url).searchParams.has("download")
    return new Response(file.data, {
      headers: {
        ...FILE_HEADERS,
        "Content-Type": isImage ? mimeType : "application/octet-stream",
        "Content-Disposition": toDisposition(file.name, isImage && !isDownload),
      },
    })
  } catch (error) {
    console.error("[inbox] Attachment was not read", errorCode(error))
    return refuse(500)
  }
}
