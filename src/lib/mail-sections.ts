export const MAIL_SECTIONS = [
  "inbox",
  "needs-reply",
  "starred",
  "drafts",
  "sent",
  "snoozed",
  "scheduled",
  "archive",
  "spam",
  "bin",
] as const

export type MailSection = (typeof MAIL_SECTIONS)[number]

export const MAIL_SECTION_ROUTES: Record<MailSection, string> = {
  inbox: "/inbox",
  "needs-reply": "/needs-reply",
  starred: "/starred",
  drafts: "/drafts",
  sent: "/sent",
  snoozed: "/snoozed",
  scheduled: "/scheduled",
  archive: "/archive",
  spam: "/spam",
  bin: "/bin",
}

const MAILBOX_ROUTE = "mailboxes"

export function mailboxRoute(
  mailboxId: string,
  section: MailSection = "inbox"
) {
  const route = `/${MAILBOX_ROUTE}/${mailboxId}`
  return section === "inbox" ? route : `${route}/${section}`
}

export function sectionRoute(section: MailSection, mailboxId?: string) {
  return mailboxId
    ? mailboxRoute(mailboxId, section)
    : MAIL_SECTION_ROUTES[section]
}

export function folderRoute(folderId: string) {
  return `/folders/${folderId}`
}

export function findSection(name?: string) {
  return MAIL_SECTIONS.find((section) => section === name)
}

export function readMailRoute(pathname: string) {
  const [first, mailboxId, section] = pathname.split("/").filter(Boolean)
  return first === MAILBOX_ROUTE
    ? { mailboxId, section: findSection(section ?? "inbox") }
    : { mailboxId: undefined, section: findSection(first) }
}
