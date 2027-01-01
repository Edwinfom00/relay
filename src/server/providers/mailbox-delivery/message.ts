import "server-only"
import { convert } from "html-to-text"
import { createTransport, type SendMailOptions } from "nodemailer"
import type { OutgoingMail } from "./types"

const composer = createTransport({
  streamTransport: true,
  buffer: true,
  newline: "windows",
})

function toPlainText(html: string) {
  return convert(html, {
    wordwrap: false,
    selectors: [
      { selector: "img", format: "skip" },
      { selector: "a", options: { hideLinkHrefIfSameAsText: true } },
    ],
  })
}

export function toMessage({
  from,
  to,
  cc,
  bcc,
  subject,
  html,
  attachments,
  answered,
}: OutgoingMail): SendMailOptions {
  return {
    from,
    to,
    cc,
    bcc,
    subject,
    html,
    text: toPlainText(html),
    attachments: attachments.map(({ name, mimeType, data, contentId }) => ({
      filename: name || false,
      contentType: mimeType,
      content: Buffer.from(data),
      cid: contentId,
      contentDisposition: contentId ? "inline" : "attachment",
    })),
    inReplyTo: answered?.references.at(-1),
    references: answered?.references,
    attachDataUrls: true,
    disableFileAccess: true,
    disableUrlAccess: true,
  }
}

export async function composeMessage(mail: OutgoingMail) {
  const { message } = await composer.sendMail(toMessage(mail))
  return message as Buffer
}
