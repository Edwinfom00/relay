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

export async function lookUpMailHosts(
  domain: string
): Promise<MailHostsResult> {
  const resolver = new Resolver({
    timeout: LOOKUP_TIMEOUT_MS,
    tries: LOOKUP_TRIES,
  })

  try {
    const records = await resolver.resolveMx(domain)
    const hosts = records
      .sort((first, second) => first.priority - second.priority)
      .map(({ exchange }) => exchange.toLowerCase().replace(/\.$/, ""))
      .filter(Boolean)
    return hosts.length ? { status: "found", hosts } : { status: "none" }
  } catch (error) {
    const code = errorCode(error)
    return typeof code === "string" && NO_MAIL_CODES.includes(code)
      ? { status: "none" }
      : { status: "unavailable" }
  }
}
