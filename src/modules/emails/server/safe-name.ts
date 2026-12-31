import "server-only"

const LINK_LIKE_TEXT = /[/\\@]|:\/\/|\bwww\.|\.\p{L}{2,}/iu

export function safeName(name: string, fallback: string) {
  const trimmed = name.replace(/\s+/g, " ").trim()
  if (!trimmed || LINK_LIKE_TEXT.test(trimmed)) return fallback
  return trimmed
}
