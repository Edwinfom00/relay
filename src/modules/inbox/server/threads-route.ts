import "server-only"
import { errorCode } from "@/lib/error-code"
import {
  readSearch,
  readSearchParams,
} from "@/modules/inbox/validators/inbox-search"
import { threadViewSchema } from "@/modules/inbox/validators/thread-view"
import { groupThreads } from "./group-threads"
import { findReader, PRIVATE_HEADERS, refuse } from "./private-response"
import { readThreads } from "./queries"

export async function handleThreadsRequest(request: Request) {
  const params = new URL(request.url).searchParams
  const view = threadViewSchema.safeParse({
    kind: params.get("kind"),
    id: params.get("id"),
    section: params.get("section") ?? undefined,
  })
  if (!view.success) return refuse(400)

  try {
    const reader = await findReader()
    if (!reader) return refuse(401)

    const page = await readThreads(
      reader,
      view.data,
      readSearch(readSearchParams(params))
    )
    if (!page) return refuse(404)
    return Response.json(
      { groups: await groupThreads(page), hasMore: page.hasMore },
      { headers: PRIVATE_HEADERS }
    )
  } catch (error) {
    console.error("[inbox] Threads were not read", errorCode(error))
    return refuse(500)
  }
}
