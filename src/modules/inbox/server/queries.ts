import "server-only"
import { subDays } from "date-fns"
import { notFound } from "next/navigation"
import type { Session } from "@/lib/auth"
import type { MailSection } from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import {
  listReadableMailboxes,
  listSendableMailboxes,
} from "@/modules/accounts/server"
import {
  listCustomFolders,
  listMailDrafts,
  listThreads,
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
  const [workspace, mailboxes, preferences] = await Promise.all([
    getActiveWorkspace(user.id, workspaceId),
    workspaceId ? listReadableMailboxes({ userId: user.id, workspaceId }) : [],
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
    timeZone: preferences?.timeZone,
  }
}

export async function getReader() {
  return loadReader(await requireVerifiedSession())
}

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

function toScope(view: ThreadView, userId: string): ThreadScope {
  if (view.kind === "folder") return { folderId: view.id }
  if (view.kind === "everywhere") return { section: "everywhere", userId }
  return { section: view.kind === "section" ? view.id : "inbox", userId }
}

export async function readThreads(
  { mailboxes: readable, timeZone, userId }: Reader,
  view: ThreadView,
  requested: InboxSearch
) {
  const mailboxes =
    view.kind === "mailbox"
      ? readable.filter(({ id }) => id === view.id)
      : readable
  if (view.kind === "mailbox" && mailboxes.length === 0) return undefined

  const limit =
    view.kind === "everywhere" ? FOUND_THREADS_MAX : INBOX_THREADS_MAX
  const search = withKnownMailbox(requested, mailboxes)
  const searched = search.mailbox
    ? mailboxes.filter(({ id }) => id === search.mailbox)
    : mailboxes
  const threads = await listThreads(
    searched.map(({ id }) => id),
    toScope(view, userId),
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

export async function getInbox(
  section: MailSection,
  searchParams: InboxSearchParams
) {
  const reader = await getReader()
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

export async function getMailboxInbox(
  mailboxId: string,
  searchParams: InboxSearchParams
) {
  const page = await getPage(
    await getReader(),
    { kind: "mailbox", id: mailboxId },
    searchParams
  )
  const [{ name, address }] = page.mailboxes
  return { ...page, name: name || address }
}

export async function getFolder(
  folderId: string,
  searchParams: InboxSearchParams
) {
  const reader = await getReader()
  const [folders, page] = await Promise.all([
    listCustomFolders(reader.mailboxes.map(({ id }) => id)),
    getPage(reader, { kind: "folder", id: folderId }, searchParams),
  ])
  const folder = folders.find(({ id }) => id === folderId)
  if (!folder) notFound()
  return { ...page, name: folder.name }
}

export async function getCommandMenu() {
  const { workspace, mailboxes } = await getReader()
  if (!workspace) return undefined
  return {
    workspace,
    mailboxes,
    folders: await listCustomFolders(mailboxes.map(({ id }) => id)),
  }
}

export async function getComposer() {
  const { user, session } = await requireVerifiedSession()
  const workspaceId = session.activeOrganizationId
  const workspace = await getActiveWorkspace(user.id, workspaceId)
  if (!workspace) return undefined
  const { id, name, logo } = workspace
  return {
    workspace: { id, name, logo },
    mailboxes: await listSendableMailboxes({ userId: user.id, workspaceId: id }),
  }
}

export type ThreadPage = Awaited<ReturnType<typeof getPage>> &
  Partial<Pick<Awaited<ReturnType<typeof getInbox>>, "drafts">>
