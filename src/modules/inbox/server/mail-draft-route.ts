import "server-only"
import { errorCode } from "@/lib/error-code"
import { getMailDraft } from "@/modules/email/server"
import type { MailDraft } from "@/modules/inbox/@types"
import { mailDraftIdSchema } from "@/modules/inbox/validators/mail-draft"
import { findReader, PRIVATE_HEADERS, refuse } from "./private-response"

type MailDraftContext = {
  params: Promise<{ draftId: string }>
}

export async function handleMailDraftRequest(
  _request: Request,
  { params }: MailDraftContext
) {
  const { draftId } = await params
  const parsed = mailDraftIdSchema.safeParse({ id: draftId })
  if (!parsed.success) return refuse(400)

  try {
    const reader = await findReader()
    if (!reader) return refuse(401)

    const draft: MailDraft | undefined = await getMailDraft(
      reader.userId,
      reader.mailboxes.map(({ id }) => id),
      parsed.data.id
    )
    if (!draft) return refuse(404)
    return Response.json(draft, { headers: PRIVATE_HEADERS })
  } catch (error) {
    console.error("[inbox] Draft was not read", errorCode(error))
    return refuse(500)
  }
}
