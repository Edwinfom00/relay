import "server-only"
import { Resolver } from "node:dns/promises"

type MailHostsResult =
  | { status: "found"; hosts: string[] }
  | { status: "none" }
  | { status: "unavailable" }

const LOOKUP_TIMEOUT_MS = 2_000

const LOOKUP_TRIES = 2

const NO_MAIL_CODES = ["ENOTFOUND", "ENODATA"]

function errorCode(error: unknown) {
  return error instanceof Error && "code" in error ? error.code : undefined
}

function createResolver() {
  return new Resolver({ timeout: LOOKUP_TIMEOUT_MS, tries: LOOKUP_TRIES })
}

function normalizeHost(host: string) {
  return host.toLowerCase().replace(/\.$/, "")
}

export async function lookUpMailHosts(
  domain: string
): Promise<MailHostsResult> {
  const resolver = createResolver()

  try {
    const records = await resolver.resolveMx(domain)
    const hosts = records
      .sort((first, second) => first.priority - second.priority)
      .map(({ exchange }) => normalizeHost(exchange))
      .filter(Boolean)
    return hosts.length ? { status: "found", hosts } : { status: "none" }
  } catch (error) {
    const code = errorCode(error)
    return typeof code === "string" && NO_MAIL_CODES.includes(code)
      ? { status: "none" }
      : { status: "unavailable" }
  }
}

export async function lookUpImapServer(domain: string) {
  try {
    const records = await createResolver().resolveSrv(`_imaps._tcp.${domain}`)
    const [preferred] = records
      .filter(({ name }) => normalizeHost(name))
      .sort((first, second) => first.priority - second.priority)
    return (
      preferred && { host: normalizeHost(preferred.name), port: preferred.port }
    )
  } catch {
    return undefined
  }
}
