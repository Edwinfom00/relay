import "server-only"
import { errorCode } from "@/lib/error-code"
import { listConversation } from "@/modules/email/server"
import { readConversationSchema } from "@/modules/inbox/validators/read-mail"
import { toConversation } from "./conversation"
import { findReader, PRIVATE_HEADERS, refuse } from "./private-response"

export async function handleConversationRequest(request: Request) {
  const mailIds = readConversationSchema.safeParse(
    new URL(request.url).searchParams.getAll("mail")
  )
  if (!mailIds.success) return refuse(400)

  try {
    const reader = await findReader()
    if (!reader) return refuse(401)
    if (!reader.workspace) return refuse(404)

    const mails = await listConversation(
      reader.mailboxes.map(({ id }) => id),
      mailIds.data,
      reader.userId
    )
    if (mails.length === 0) return refuse(404)
    return Response.json(
      await toConversation(mails, reader.workspace, reader.timeZone),
      { headers: PRIVATE_HEADERS }
    )
  } catch (error) {
    console.error("[inbox] Conversation was not read", errorCode(error))
    return refuse(500)
  }
}
