const ROOT_PART = "root"

export function mailFileUrl(route: string, mailId: string, partId: string) {
  return `${route}/${encodeURIComponent(mailId)}/files/${partId || ROOT_PART}`
}

export function readPartId(segment: string) {
  return segment === ROOT_PART ? "" : segment
}
