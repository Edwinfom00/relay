import "server-only"
import { randomUUID } from "node:crypto"
import { isThrottled } from "@/server/providers/mailbox-source/gmail-request"
import { composeMessage } from "./message"
import { postMail, toRefusal } from "./request"
import { DeliveryRefusal, type MailboxDelivery } from "./types"

const UPLOAD_URL =
  "https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send?uploadType=multipart"

const MESSAGE_MAX_BYTES = 35 * 1_000_000

export const deliverWithGmail: MailboxDelivery = async (access, mail) => {
  const message = await composeMessage(mail)
  if (message.length > MESSAGE_MAX_BYTES) throw new DeliveryRefusal("tooLarge")

  const boundary = `relay-${randomUUID()}`
  const metadata = JSON.stringify({ threadId: mail.answered?.threadId })
  const response = await postMail(access, {
    url: UPLOAD_URL,
    contentType: `multipart/related; boundary=${boundary}`,
    body: new Uint8Array(
      Buffer.concat([
        Buffer.from(
          `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: message/rfc822\r\n\r\n`
        ),
        message,
        Buffer.from(`\r\n--${boundary}--`),
      ])
    ),
  })
  if (response.ok) return
  if (await isThrottled(response)) throw new DeliveryRefusal("throttled")
  throw toRefusal(response.status)
}
