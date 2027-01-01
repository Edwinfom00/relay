import "server-only"
import { sendNotification, WebPushError } from "web-push"
import { CodedError, errorCode } from "@/lib/error-code"
import { readPushConfig } from "./config"

export { isPushEndpoint, mustAlwaysShow } from "./endpoints"

export type PushTarget = {
  endpoint: string
  p256dh: string
  auth: string
}

const MESSAGE_LIFETIME_SECONDS = 12 * 60 * 60

const SEND_TIMEOUT_MS = 10_000

const GONE_STATUSES = [404, 410]

export function getPushPublicKey() {
  return readPushConfig()?.publicKey
}

export async function sendPush(
  { endpoint, p256dh, auth }: PushTarget,
  message: object
): Promise<"sent" | "gone"> {
  const config = readPushConfig()
  if (!config) throw new CodedError("push-not-configured")

  try {
    await sendNotification(
      { endpoint, keys: { p256dh, auth } },
      JSON.stringify(message),
      {
        vapidDetails: config,
        TTL: MESSAGE_LIFETIME_SECONDS,
        timeout: SEND_TIMEOUT_MS,
        urgency: "high",
      }
    )
    return "sent"
  } catch (error) {
    if (!(error instanceof WebPushError)) {
      throw new CodedError(errorCode(error))
    }
    if (GONE_STATUSES.includes(error.statusCode)) return "gone"
    throw new CodedError(`push-${error.statusCode}`)
  }
}
