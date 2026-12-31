import "server-only"
import { errorCode } from "@/lib/error-code"
import { getSession } from "@/lib/session"
import {
  readSearch,
  readSearchParams,
} from "@/modules/inbox/validators/inbox-search"
import { threadViewSchema } from "@/modules/inbox/validators/thread-view"
import { groupThreads } from "./group-threads"
import { loadReader, readThreads } from "./queries"

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" }

function refuse(status: number) {
  return new Response(null, { status, headers: PRIVATE_HEADERS })
}

export async function handleThreadsRequest(request: Request) {
  const params = new URL(request.url).searchParams
  const view = threadViewSchema.safeParse({
    kind: params.get("kind"),
    id: params.get("id"),
  })
  if (!view.success) return refuse(400)

  try {
    const session = await getSession()
    if (!session?.user.emailVerified) return refuse(401)

    const page = await readThreads(
      await loadReader(session),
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
