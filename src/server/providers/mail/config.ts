import "server-only"

const SENDER_NAME = "Relay"

const DEFAULT_SENDER = "hello"

export function readMailConfig() {
  const apiKey = process.env.RESEND_API_KEY
  const domain = process.env.EMAIL_DOMAIN
  if (!apiKey || !domain) return undefined

  const sender = process.env.EMAIL_SENDER || DEFAULT_SENDER
  return { apiKey, from: `${SENDER_NAME} <${sender}@${domain}>` }
}
