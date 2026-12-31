import "server-only"

export function readMailConfig() {
  const apiKey = process.env.RESEND_API_KEY
  const domain = process.env.EMAIL_DOMAIN
  if (!apiKey || !domain) return undefined

  return { apiKey, domain }
}
