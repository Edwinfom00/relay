import "server-only"
import { download } from "./download"

const PAGE_MAX_BYTES = 512 * 1024

const HEAD_END = "</head>"

const ICONS_MAX = 3

const ICON_SIZE_MIN = 48

const TOUCH_ICON_SIZE = 180

const DEFAULT_ICON_PATH = "/apple-touch-icon.png"

const LINK_TAG = /<link\b[^>]*>/gi

const ATTRIBUTE = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g

function readAttributes(tag: string) {
  return new Map(
    Array.from(tag.matchAll(ATTRIBUTE), ([, name, ...values]) => [
      name.toLowerCase(),
      (values.find((value) => value !== undefined) ?? "").replaceAll(
        "&amp;",
        "&"
      ),
    ])
  )
}

function iconScore(attributes: Map<string, string>) {
  const kinds = (attributes.get("rel") ?? "").toLowerCase().split(/\s+/)
  const size = Number.parseInt(attributes.get("sizes") ?? "", 10) || 0
  if (kinds.some((kind) => kind.startsWith("apple-touch-icon"))) {
    return 2_000 + (size || TOUCH_ICON_SIZE)
  }
  if (!kinds.includes("icon")) return 0
  const href = attributes.get("href") ?? ""
  if (/\.ico(\?|$)/i.test(href)) return 0
  const isVector =
    attributes.get("type") === "image/svg+xml" || /\.svg(\?|$)/i.test(href)
  if (isVector) return 1_000
  if (size === 0) return 1
  return size >= ICON_SIZE_MIN ? size : 0
}

function toIconUrl(href: string, page: URL) {
  try {
    return new URL(href, page).toString()
  } catch {
    return undefined
  }
}

async function openHomePage(domain: string, signal: AbortSignal) {
  const options = { maxBytes: PAGE_MAX_BYTES, stopAt: HEAD_END, signal }
  try {
    return await download(`https://${domain}/`, options)
  } catch {
    return download(`https://www.${domain}/`, options)
  }
}

export async function findWebsiteIcons(domain: string, signal: AbortSignal) {
  const defaultIcon = `https://${domain}${DEFAULT_ICON_PATH}`
  try {
    const { url, body } = await openHomePage(domain, signal)
    const icons = Array.from(
      body.toString("utf8").matchAll(LINK_TAG),
      ([tag]) => readAttributes(tag)
    )
      .map((attributes) => ({
        score: iconScore(attributes),
        href: attributes.get("href"),
      }))
      .filter(({ score, href }) => score > 0 && href)
      .sort((first, second) => second.score - first.score)
      .slice(0, ICONS_MAX)
      .flatMap(({ href }) => toIconUrl(href ?? "", url) ?? [])
    return [...icons, new URL(DEFAULT_ICON_PATH, url).toString()]
  } catch {
    return [defaultIcon]
  }
}
