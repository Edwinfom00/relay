import "server-only"
import { errorCode } from "@/lib/error-code"
import { readScheduledLetter } from "@/modules/email/server"
import type { ScheduledLetter } from "@/modules/inbox/@types"
import { scheduledMailIdSchema } from "@/modules/inbox/validators/scheduled-mail"
import { toSafeHtml } from "./mail-html"
import { findReader, PRIVATE_HEADERS, refuse } from "./private-response"

type ScheduledLetterContext = {
  params: Promise<{ mailId: string }>
}

export async function handleScheduledLetterRequest(
  _request: Request,
  { params }: ScheduledLetterContext
) {
  const { mailId } = await params
  const parsed = scheduledMailIdSchema.safeParse({ id: mailId })
  if (!parsed.success) return refuse(400)

  try {
    const reader = await findReader()
    if (!reader) return refuse(401)

    const stored = await readScheduledLetter(
      {
        userId: reader.userId,
        mailboxIds: reader.mailboxes.map(({ id }) => id),
      },
      parsed.data.id
    )
    if (!stored) return refuse(404)

    const { html, isDesigned } = toSafeHtml(stored.html, (contentId) => {
      const image = stored.images.find(
        (candidate) => candidate.contentId?.toLowerCase() === contentId
      )
      return (
        image &&
        `data:${image.mimeType};base64,${Buffer.from(image.data).toString("base64")}`
      )
    })
    const letter: ScheduledLetter = { html, isDesigned }
    return Response.json(letter, { headers: PRIVATE_HEADERS })
  } catch (error) {
    console.error("[inbox] Scheduled mail was not read", errorCode(error))
    return refuse(500)
  }
}
