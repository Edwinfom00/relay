import "server-only"
import { Resolver } from "node:dns/promises"

const LOOKUP_TIMEOUT_MS = 1_500

const LOOKUP_TRIES = 1

const RECORD_VERSION = /^v=BIMI1\s*;/i

const LOGO_LOCATION = /;\s*l=\s*(https:[^;\s]+)/i

export async function findPublishedLogo(domain: string) {
  const resolver = new Resolver({
    timeout: LOOKUP_TIMEOUT_MS,
    tries: LOOKUP_TRIES,
  })
  try {
    const records = await resolver.resolveTxt(`default._bimi.${domain}`)
    return records
      .map((chunks) => chunks.join(""))
      .find((record) => RECORD_VERSION.test(record))
      ?.match(LOGO_LOCATION)?.[1]
  } catch {
    return undefined
  }
}
