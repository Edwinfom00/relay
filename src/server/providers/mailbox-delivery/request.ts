import "server-only"
import { CodedError, errorCode } from "@/lib/error-code"
import { fetchProvider } from "@/server/providers/mailbox-oauth/request"
import { DeliveryRefusal, type DeliveryAccess } from "./types"

type DeliveryRequest = {
  url: string
  contentType: string
  body: BodyInit
}

const DELIVERY_TIMEOUT_MS = 60_000

const UNSENT_CODES = [
  "ENOTFOUND",
  "EAI_AGAIN",
  "ECONNREFUSED",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
]

export async function postMail(
  access: DeliveryAccess,
  { url, contentType, body }: DeliveryRequest
) {
  if (access.kind !== "token") throw new CodedError("mail_delivery_token_missing")

  try {
    return await fetchProvider(
      url,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${access.accessToken}`,
          "content-type": contentType,
        },
        body,
      },
      DELIVERY_TIMEOUT_MS
    )
  } catch (error) {
    throw new DeliveryRefusal(
      UNSENT_CODES.includes(errorCode(error)) ? "unavailable" : "uncertain"
    )
  }
}

export function toRefusal(status: number) {
  if (status === 401) return new DeliveryRefusal("unauthorized")
  if (status === 413) return new DeliveryRefusal("tooLarge")
  if (status === 429) return new DeliveryRefusal("throttled")
  return new DeliveryRefusal(status >= 500 ? "uncertain" : "rejected")
}
