import "server-only"
import { z } from "zod"
import { CodedError } from "@/lib/error-code"
import { fetchProvider } from "@/server/providers/mailbox-oauth/request"
import { SourceRefusal } from "./types"

const API_URL = "https://gmail.googleapis.com/gmail/v1/users/me"

const THROTTLE_REASONS = [
  "rateLimitExceeded",
  "userRateLimitExceeded",
  "dailyLimitExceeded",
  "quotaExceeded",
]

const failureSchema = z.object({
  error: z.object({
    errors: z.array(z.object({ reason: z.string() })).default([]),
  }),
})

export async function isThrottled(response: Response) {
  if (response.status === 429) return true
  if (response.status !== 403) return false
  const failure = failureSchema.safeParse(
    await response.json().catch(() => undefined)
  )
  return !!failure.data?.error.errors.some(({ reason }) =>
    THROTTLE_REASONS.includes(reason)
  )
}

async function reachGmail(
  url: string,
  accessToken: string,
  timeoutMs?: number,
  body?: object
) {
  const headers = { authorization: `Bearer ${accessToken}` }
  try {
    return await fetchProvider(
      url,
      body
        ? {
            method: "POST",
            headers: { ...headers, "content-type": "application/json" },
            body: JSON.stringify(body),
          }
        : { headers },
      timeoutMs
    )
  } catch {
    throw new SourceRefusal("unavailable")
  }
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    throw new SourceRefusal("unavailable")
  }
}

async function readFailedStatus(response: Response) {
  if (response.status === 401) throw new SourceRefusal("unauthorized")
  if (response.status >= 500) throw new SourceRefusal("unavailable")
  if (await isThrottled(response)) throw new SourceRefusal("throttled")
  return response.status
}

export async function commandGmail(
  accessToken: string,
  path: string,
  body: object
) {
  const response = await reachGmail(
    `${API_URL}/${path}`,
    accessToken,
    undefined,
    body
  )
  if (!response.ok) throw unexpectedStatus(await readFailedStatus(response))
}

export async function requestGmail<TSchema extends z.ZodType>(
  accessToken: string,
  path: string,
  query: [string, string][],
  schema: TSchema,
  timeoutMs?: number
): Promise<z.infer<TSchema> | { failedStatus: number }> {
  const search = new URLSearchParams(query)
  const response = await reachGmail(
    `${API_URL}/${path}?${search}`,
    accessToken,
    timeoutMs
  )
  if (response.ok) return schema.parse(await readBody(response))
  return { failedStatus: await readFailedStatus(response) }
}

export function hasFailed(result: object): result is { failedStatus: number } {
  return "failedStatus" in result
}

export function unexpectedStatus(status: number) {
  return new CodedError(`gmail_${status}`)
}
