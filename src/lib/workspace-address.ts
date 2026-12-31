export const WORKSPACE_ADDRESS_MIN_LENGTH = 3

export const WORKSPACE_ADDRESS_MAX_LENGTH = 40

const ADDRESS_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function normalizeAddressInput(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, WORKSPACE_ADDRESS_MAX_LENGTH)
}

export function addressFromName(name: string) {
  return normalizeAddressInput(name).replace(/-$/, "")
}

export function isWorkspaceAddress(address: string) {
  return (
    address.length >= WORKSPACE_ADDRESS_MIN_LENGTH &&
    address.length <= WORKSPACE_ADDRESS_MAX_LENGTH &&
    ADDRESS_PATTERN.test(address)
  )
}
