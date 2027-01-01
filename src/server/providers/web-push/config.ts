import "server-only"
import { appUrl } from "@/lib/app-url"

const LOCAL_SUBJECT = "mailto:relay@localhost"

export function readPushConfig() {
  const publicKey = process.env.VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) return undefined

  const address = appUrl("/")
  const subject = address.startsWith("https:") ? address : LOCAL_SUBJECT
  return { publicKey, privateKey, subject }
}
