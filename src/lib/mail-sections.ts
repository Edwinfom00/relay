export const MAIL_SECTIONS = [
  "inbox",
  "starred",
  "drafts",
  "sent",
  "archive",
  "spam",
  "bin",
] as const

export type MailSection = (typeof MAIL_SECTIONS)[number]

export const MAIL_SECTION_ROUTES: Record<MailSection, string> = {
  inbox: "/inbox",
  starred: "/starred",
  drafts: "/drafts",
  sent: "/sent",
  archive: "/archive",
  spam: "/spam",
  bin: "/bin",
}

export function mailboxRoute(mailboxId: string) {
  return `/mailboxes/${mailboxId}`
}

export function folderRoute(folderId: string) {
  return `/folders/${folderId}`
}
