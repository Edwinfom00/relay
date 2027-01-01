import "server-only"
import { cache } from "react"
import { subDays } from "date-fns"
import { notFound, redirect } from "next/navigation"
import type { Session } from "@/lib/auth"
import { OPENED_MAIL_PARAM, openedMailUrl } from "@/lib/mail-arrival"
import {
  folderRoute,
  MAIL_SECTION_ROUTES,
  type MailSection,
} from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import {
  listReadableMailboxes,
  listSendableMailboxes,
} from "@/modules/accounts/server"
import {
  findFolderOutsideInbox,
  isMailSnoozed,
  listCustomFolders,
  listMailDrafts,
  listRelayFolders,
  listScheduledMails,
  listThreads,
  type RelayFolder,
  type ThreadFilters,
  type ThreadScope,
} from "@/modules/email/server"
import type { InboxSearchParams, ThreadMark } from "@/modules/inbox/@types"
import {
  DEFAULT_TIME_ZONE,
  INBOX_THREADS_MAX,
  PERIOD_DAYS,
} from "@/modules/inbox/constants"
import { FOUND_THREADS_MAX } from "@/modules/inbox/constants/command"
import {
  readSearch,
  withKnownMailbox,
  type InboxSearch,
} from "@/modules/inbox/validators/inbox-search"
import type { ThreadView } from "@/modules/inbox/validators/thread-view"
import { getPreferences } from "@/modules/preferences/server"
import { getActiveWorkspace } from "@/modules/workspaces/server"

export async function loadReader({ user, session }: Session) {
  const workspaceId = session.activeOrganizationId
  const actor = workspaceId ? { userId: user.id, workspaceId } : undefined
  const [workspace, mailboxes, folders, preferences] = await Promise.all([
    getActiveWorkspace(user.id, workspaceId),
    actor ? listReadableMailboxes(actor) : [],
    actor ? listRelayFolders(actor) : [],
    getPreferences(user.id),
  ])
  return {
    userId: user.id,
    workspace: workspace && {
      id: workspace.id,
      name: workspace.name,
      logo: workspace.logo,
    },
    mailboxes: workspace ? mailboxes : [],
    folders: workspace ? folders : [],
    timeZone: preferences?.timeZone,
  }
}

export const getReader = cache(async () =>
  loadReader(await requireVerifiedSession())
)

type Reader = Awaited<ReturnType<typeof loadReader>>

function dayInZone(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  return ["year", "month", "day"]
    .map((unit) => parts.find(({ type }) => type === unit)?.value)
    .join("-")
}

function toReceivedRange(
  { period, firstDay, lastDay }: InboxSearch,
  timeZone: string
): ThreadFilters["received"] {
  if (period === "any") return undefined
  if (period === "custom") return { firstDay, lastDay, timeZone }
  return {
    firstDay: dayInZone(subDays(new Date(), PERIOD_DAYS[period]), timeZone),
    timeZone,
  }
}

function toFilters(
  search: InboxSearch,
  addresses: string[],
  timeZone: string
): ThreadFilters {
  const { query, category, marks, match, rules } = search

  function eitherMark(yes: ThreadMark, no: ThreadMark) {
    if (marks.includes(yes) === marks.includes(no)) return undefined
    return marks.includes(yes)
  }

  return {
    query,
    category: category === "all" ? undefined : category,
    isUnread: eitherMark("unread", "read"),
    isStarred: marks.includes("starred"),
    isImportant: marks.includes("important"),
    isReplied: eitherMark("replied", "unanswered"),
    hasAttachments: marks.includes("attachments"),
    sentTo: marks.includes("toMe") ? addresses : undefined,
    received: toReceivedRange(search, timeZone),
    rules,
    matchesAnyRule: match === "any",
  }
}

function toScope(
  view: ThreadView,
  userId: string,
  folders: RelayFolder[],
  folder?: RelayFolder
): ThreadScope {
  if (folder) return { userId, folder }
  if (view.kind === "folder") return { userId, folderId: view.id }
  if (view.kind === "mailbox") {
    return { section: view.section, userId, folders }
  }
  return {
    section: view.kind === "section" ? view.id : view.kind,
    userId,
    folders,
  }
}

export async function readThreads(
  { mailboxes: readable, folders, timeZone, userId }: Reader,
  view: ThreadView,
  requested: InboxSearch
) {
  const folder =
    view.kind === "folder"
      ? folders.find(({ id }) => id === view.id)
      : undefined
  const onlyMailboxId = view.kind === "mailbox" ? view.id : folder?.mailboxId
  const mailboxes = onlyMailboxId
    ? readable.filter(({ id }) => id === onlyMailboxId)
    : readable
  if (view.kind === "mailbox" && mailboxes.length === 0) return undefined

  const limit =
    view.kind === "everywhere" || view.kind === "received"
      ? FOUND_THREADS_MAX
      : INBOX_THREADS_MAX
  const search = withKnownMailbox(requested, mailboxes)
  const searched = search.mailbox
    ? mailboxes.filter(({ id }) => id === search.mailbox)
    : mailboxes
  const threads = await listThreads(
    searched.map(({ id }) => id),
    toScope(view, userId, folders, folder),
    toFilters(
      search,
      searched.map(({ address }) => address),
      timeZone ?? DEFAULT_TIME_ZONE
    ),
    limit + 1
  )
  return {
    view,
    mailboxes,
    everyMailbox: readable,
    search,
    threads: threads.slice(0, limit),
    hasMore: threads.length > limit,
    timeZone,
  }
}

async function getPage(
  reader: Reader,
  view: ThreadView,
  searchParams: InboxSearchParams
) {
  const page = await readThreads(reader, view, readSearch(await searchParams))
  if (!page) notFound()
  return page
}

async function openOutsideInbox(
  { mailboxes, folders, userId }: Reader,
  searchParams: InboxSearchParams
) {
  const messageId = (await searchParams)[OPENED_MAIL_PARAM]
  if (typeof messageId !== "string") return
  const mailboxIds = mailboxes.map(({ id }) => id)
  const [folder, isSnoozed] = await Promise.all([
    findFolderOutsideInbox(mailboxIds, folders, messageId),
    isMailSnoozed({ userId, mailboxIds }, messageId),
  ])
  if (isSnoozed) redirect(openedMailUrl(messageId, MAIL_SECTION_ROUTES.snoozed))
  if (folder) redirect(openedMailUrl(messageId, folderRoute(folder.id)))
}

export async function getInbox(
  section: MailSection,
  searchParams: InboxSearchParams
) {
  const reader = await getReader()
  if (section === "inbox") await openOutsideInbox(reader, searchParams)
  const [page, drafts] = await Promise.all([
    getPage(reader, { kind: "section", id: section }, searchParams),
    section === "drafts"
      ? listMailDrafts(
          reader.userId,
          reader.mailboxes.map(({ id }) => id)
        )
      : [],
  ])
  return { ...page, drafts }
}

export async function getMailboxPage(
  mailboxId: string,
  section: MailSection,
  searchParams: InboxSearchParams
) {
  const reader = await getReader()
  const isReadable = reader.mailboxes.some(({ id }) => id === mailboxId)
  const [page, drafts] = await Promise.all([
    getPage(reader, { kind: "mailbox", id: mailboxId, section }, searchParams),
    section === "drafts" && isReadable
      ? listMailDrafts(reader.userId, [mailboxId])
      : [],
  ])
  return { ...page, drafts }
}

export async function getScheduled(mailboxId?: string) {
  const { userId, mailboxes, timeZone } = await getReader()
  const shown = mailboxId
    ? mailboxes.filter(({ id }) => id === mailboxId)
    : mailboxes
  if (mailboxId && shown.length === 0) notFound()
  const mails = await listScheduledMails({
    userId,
    mailboxIds: shown.map(({ id }) => id),
  })
  return { mails, mailboxes, timeZone }
}

export async function getFolder(
  folderId: string,
  searchParams: InboxSearchParams
) {
  const reader = await getReader()
  const relayFolder = reader.folders.find(({ id }) => id === folderId)
  const [providerFolders, page] = await Promise.all([
    relayFolder ? [] : listCustomFolders(reader.mailboxes.map(({ id }) => id)),
    getPage(reader, { kind: "folder", id: folderId }, searchParams),
  ])
  const folder =
    relayFolder ?? providerFolders.find(({ id }) => id === folderId)
  if (!folder) notFound()
  return { ...page, name: folder.name, isRelayFolder: !!relayFolder }
}

export async function getCommandMenu() {
  const { workspace, mailboxes, folders } = await getReader()
  if (!workspace) return undefined
  const providerFolders = await listCustomFolders(
    mailboxes.map(({ id }) => id)
  )
  return {
    workspace,
    mailboxes,
    folders: [
      ...folders.map(({ id, name, icon }) => ({ id, name, icon })),
      ...providerFolders.map(({ id, name }) => ({ id, name })),
    ],
  }
}

export async function getFolderDialogs() {
  const { workspace, mailboxes, folders } = await getReader()
  return workspace && { workspaceId: workspace.id, mailboxes, folders }
}

export async function getComposer() {
  const { user, session } = await requireVerifiedSession()
  const workspaceId = session.activeOrganizationId
  const [workspace, preferences] = await Promise.all([
    getActiveWorkspace(user.id, workspaceId),
    getPreferences(user.id),
  ])
  if (!workspace) return undefined
  const { id, name, logo } = workspace
  return {
    timeZone: preferences?.timeZone ?? undefined,
    workspace: { id, name, logo },
    mailboxes: await listSendableMailboxes({ userId: user.id, workspaceId: id }),
  }
}

export type ThreadPage = Awaited<ReturnType<typeof getPage>> &
  Partial<
    Pick<Awaited<ReturnType<typeof getInbox>>, "drafts"> &
      Pick<Awaited<ReturnType<typeof getFolder>>, "isRelayFolder">
  >
