import "server-only"
import { download } from "./download"
import { findPublishedLogo } from "./published-logo"
import { renderLogo } from "./render-logo"
import { findWebsiteIcons } from "./website-icons"

const SEARCH_TIMEOUT_MS = 10_000

const LOGO_MAX_BYTES = 1024 * 1024

async function loadLogo(url: string, signal: AbortSignal) {
  try {
    const { body } = await download(url, { maxBytes: LOGO_MAX_BYTES, signal })
    return await renderLogo(body)
  } catch {
    return undefined
  }
}

export async function findSenderLogo(domain: string) {
  const signal = AbortSignal.timeout(SEARCH_TIMEOUT_MS)
  const published = await findPublishedLogo(domain)
  const publishedLogo = published && (await loadLogo(published, signal))
  if (publishedLogo) return { logo: publishedLogo, isComplete: true }

  for (const icon of await findWebsiteIcons(domain, signal)) {
    const logo = await loadLogo(icon, signal)
    if (logo) return { logo, isComplete: true }
  }
  return { logo: undefined, isComplete: !signal.aborted }
}
