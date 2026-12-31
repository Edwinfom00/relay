import "server-only"
import { Resend } from "resend"
import { readMailConfig } from "./config"

type MailMessage = {
  to: string
  subject: string
  react: React.ReactElement
  idempotencyKey?: string
}

export async function sendMail({
  to,
  subject,
  react,
  idempotencyKey,
}: MailMessage) {
  const config = readMailConfig()
  if (!config) {
    console.warn(
      "[mail] Email not sent. Set RESEND_API_KEY and EMAIL_DOMAIN to enable sending."
    )
    return
  }

  const { error } = await new Resend(config.apiKey).emails.send(
    { from: config.from, to, subject, react },
    { idempotencyKey }
  )
  if (error) throw new Error(`Resend rejected the email: ${error.message}`)
}
