type NamedMailbox = {
  id: string
  name: string | null
  address: string
}

function localPart(address: string) {
  return address.split("@")[0]
}

export function mailboxLabel(
  { id, name, address }: NamedMailbox,
  mailboxes: NamedMailbox[]
) {
  if (name) return name
  const isShared = mailboxes.some(
    (other) => other.id !== id && localPart(other.address) === localPart(address)
  )
  return isShared ? address : localPart(address)
}
