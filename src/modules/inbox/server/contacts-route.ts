import "server-only"
import { errorCode } from "@/lib/error-code"
import { searchContactsSchema } from "@/modules/inbox/validators/search-contacts"
import { readContacts } from "./contacts"
import { findReader, PRIVATE_HEADERS, refuse } from "./private-response"

export async function handleContactsRequest(request: Request) {
  const query = searchContactsSchema.safeParse(
    new URL(request.url).searchParams.get("query") ?? ""
  )
  if (!query.success) return refuse(400)

  try {
    const reader = await findReader()
    if (!reader) return refuse(401)
    return Response.json(await readContacts(reader, query.data), {
      headers: PRIVATE_HEADERS,
    })
  } catch (error) {
    console.error("[inbox] Contacts were not read", errorCode(error))
    return refuse(500)
  }
}
