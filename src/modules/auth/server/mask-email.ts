import "server-only"

const MASK = "*******"

const VISIBLE_CHARACTERS = 2

export function maskEmail(email: string) {
  const separatorIndex = email.lastIndexOf("@")
  const localPart = email.slice(0, separatorIndex)
  const visiblePart =
    localPart.length > VISIBLE_CHARACTERS
      ? localPart.slice(-VISIBLE_CHARACTERS)
      : ""
  return `${MASK}${visiblePart}${email.slice(separatorIndex)}`
}
