import "server-only"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { mailDomain } from "@/lib/mail-domain"
import {
  DEFAULT_IMAP_PORT,
  IMAP_PORTS,
  YAHOO_IMAP_HOST,
} from "@/modules/onboarding/constants/mail-access"
import type { ConnectMailServerValues } from "@/modules/onboarding/validators/connect-mail-server"
import { lookUpImapServer } from "@/server/providers/mail-routing"
import type { MailChoice } from "./require-mail-choice"

const GOOGLE_PROVIDER_ID = "google"

export async function hasGoogleSignIn() {
  const accounts = await auth.api.listUserAccounts({ headers: await headers() })
  return accounts.some(({ providerId }) => providerId === GOOGLE_PROVIDER_ID)
}

export async function suggestMailServer({
  address,
  provider,
}: MailChoice): Promise<ConnectMailServerValues> {
  const login = { username: address, password: "" }
  if (provider === "yahoo") {
    return { host: YAHOO_IMAP_HOST, port: DEFAULT_IMAP_PORT, ...login }
  }

  const domain = mailDomain(address)
  const published = await lookUpImapServer(domain)
  const port = IMAP_PORTS.find((option) => Number(option) === published?.port)
  return published && port
    ? { host: published.host, port, ...login }
    : { host: `imap.${domain}`, port: DEFAULT_IMAP_PORT, ...login }
}
