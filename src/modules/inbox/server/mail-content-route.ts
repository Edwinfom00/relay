import "server-only"
import { errorCode } from "@/lib/error-code"
import { readMailContent } from "@/modules/email/server"
import { readMailSchema } from "@/modules/inbox/validators/read-mail"
import { toMailContent } from "./mail-content"
import { findReader, PRIVATE_HEADERS, refuse } from "./private-response"

type MailContentContext = {
  params: Promise<{ messageId: string }>
}

export async function handleMailContentRequest(
  _request: Request,
  { params }: MailContentContext
) {
  const parsed = readMailSchema.safeParse(await params)
  if (!parsed.success) return refuse(400)

  try {
    const reader = await findReader()
    if (!reader) return refuse(401)

    const { messageId } = parsed.data
    const mail = await readMailContent(
      reader.mailboxes.map(({ id }) => id),
      messageId
    )
    if (!mail) return refuse(404)
    return Response.json(toMailContent(messageId, mail), {
      headers: PRIVATE_HEADERS,
    })
  } catch (error) {
    console.error("[inbox] Mail content was not read", errorCode(error))
    return refuse(500)
  }
}
