import "server-only"
import { getSession } from "@/lib/session"
import { loadReader } from "./queries"

export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" }

export function refuse(status: number) {
  return new Response(null, { status, headers: PRIVATE_HEADERS })
}

export async function findReader() {
  const session = await getSession()
  return session?.user.emailVerified ? loadReader(session) : undefined
}
