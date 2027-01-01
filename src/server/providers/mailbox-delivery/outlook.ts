import "server-only"
import { composeMessage } from "./message"
import { postMail, toRefusal } from "./request"
import { DeliveryRefusal, type MailboxDelivery } from "./types"

const SEND_URL = "https://graph.microsoft.com/v1.0/me/sendMail"

const MESSAGE_MAX_BYTES = 3 * 1_000_000

export const deliverWithOutlook: MailboxDelivery = async (access, mail) => {
  const message = await composeMessage(mail)
  if (message.length > MESSAGE_MAX_BYTES) throw new DeliveryRefusal("tooLarge")

  const response = await postMail(access, {
    url: SEND_URL,
    contentType: "text/plain",
    body: message.toString("base64"),
  })
  if (!response.ok) throw toRefusal(response.status)
}
