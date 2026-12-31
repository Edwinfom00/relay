import "server-only"
import { mailFileUrl } from "@/lib/mail-file-url"
import type { readMailContent } from "@/modules/email/server"
import type { MailContent } from "@/modules/inbox/@types"
import { MESSAGES_API_ROUTE } from "@/modules/inbox/constants/reading"
import { toSafeHtml } from "./mail-html"

type OpenedMail = NonNullable<Awaited<ReturnType<typeof readMailContent>>>

const PLAIN = {
  html: null,
  hasRemoteImages: false,
  hasHistory: false,
  isDesigned: false,
}

export function toMailContent(
  mailId: string,
  { html, text, parts, isOriginal }: OpenedMail
): MailContent {
  const embeddedIds = new Set<string>()

  function embeddedImageUrl(contentId: string) {
    const part = parts.find(
      (candidate) => candidate.contentId?.toLowerCase() === contentId
    )
    if (!part) return undefined
    embeddedIds.add(part.partId)
    return mailFileUrl(MESSAGES_API_ROUTE, mailId, part.partId)
  }

  const formatted = html ? toSafeHtml(html, embeddedImageUrl) : PLAIN
  return {
    ...formatted,
    text,
    files: parts
      .filter(({ name, partId }) => name && !embeddedIds.has(partId))
      .map(({ partId, name, mimeType, size }) => ({
        mailId,
        partId,
        name,
        mimeType,
        size,
      })),
    isOriginal,
  }
}
