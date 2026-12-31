import "server-only"
import { parseSetCookieHeader, toCookieOptions } from "better-auth/cookies"
import { cookies, headers } from "next/headers"
import { auth } from "@/lib/auth"
import type { AUTH_API_PATHS } from "@/modules/auth/constants"

type AuthApiPath = (typeof AUTH_API_PATHS)[keyof typeof AUTH_API_PATHS]

const REPLACED_HEADERS = [
  "accept",
  "accept-encoding",
  "connection",
  "content-length",
  "next-action",
  "transfer-encoding",
]

async function buildAuthHeaders() {
  const authHeaders = new Headers(await headers())
  for (const name of REPLACED_HEADERS) authHeaders.delete(name)
  authHeaders.set("content-type", "application/json")
  return authHeaders
}

async function storeResponseCookies(response: Response) {
  const setCookieHeader = response.headers.get("set-cookie")
  if (!setCookieHeader) return

  const cookieStore = await cookies()
  parseSetCookieHeader(setCookieHeader).forEach((attributes, name) => {
    if (!name) return
    cookieStore.set(name, attributes.value, toCookieOptions(attributes))
  })
}

export async function postToAuth(
  path: AuthApiPath,
  body: Record<string, string>
) {
  const { baseURL } = await auth.$context
  const response = await auth.handler(
    new Request(`${baseURL}${path}`, {
      method: "POST",
      headers: await buildAuthHeaders(),
      body: JSON.stringify(body),
    })
  )
  if (response.ok) await storeResponseCookies(response)
  return response
}
