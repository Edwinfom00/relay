export function mailDomain(address: string) {
  return address.trim().toLowerCase().split("@").at(-1) ?? ""
}
