import "server-only"
import { subDays } from "date-fns"
import { notFound } from "next/navigation"
import type { MailSection } from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import { listReadableMailboxes } from "@/modules/accounts/server"
import {
  listCustomFolders,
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
import {
  inboxSearchSchema,
  type InboxSearch,
} from "@/modules/inbox/validators/inbox-search"
import { getPreferences } from "@/modules/preferences/server"
import { getActiveWorkspace } from "@/modules/workspaces/server"

export async function getReader() {
  const { user, session } = await requireVerifiedSession()
  const workspace = await getActiveWorkspace(
    user.id,
    session.activeOrganizationId
  )
  const mailboxes = workspace
    ? await listReadableMailboxes({
        userId: user.id,
        workspaceId: workspace.id,
      })
    : []
  return { userId: user.id, mailboxes }
}

type Reader = Awaited<ReturnType<typeof getReader>>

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

async function readThreads(
  { userId, mailboxes }: Reader,
  scope: ThreadScope,
  searchParams: InboxSearchParams
) {
  const [params, preferences] = await Promise.all([
    searchParams,
    getPreferences(userId),
  ])
  const requested = inboxSearchSchema.parse(params)
  const chosen = mailboxes.filter(({ id }) => id === requested.mailbox)
  const search = { ...requested, mailbox: chosen[0]?.id ?? "" }
  const searched = chosen.length > 0 ? chosen : mailboxes
  const timeZone = preferences?.timeZone

  const threads = await listThreads(
    searched.map(({ id }) => id),
    scope,
    toFilters(
      search,
      searched.map(({ address }) => address),
      timeZone ?? DEFAULT_TIME_ZONE
    ),
    INBOX_THREADS_MAX + 1
  )
  return {
    mailboxes,
    search,
    threads: threads.slice(0, INBOX_THREADS_MAX),
    hasMore: threads.length > INBOX_THREADS_MAX,
    timeZone,
  }
}

export async function getInbox(
  section: MailSection,
  searchParams: InboxSearchParams
) {
  return readThreads(await getReader(), { section }, searchParams)
}

export async function getMailboxInbox(
  mailboxId: string,
  searchParams: InboxSearchParams
) {
  const reader = await getReader()
  const mailbox = reader.mailboxes.find(({ id }) => id === mailboxId)
  if (!mailbox) notFound()

  const inbox = await readThreads(
    { ...reader, mailboxes: [mailbox] },
    { section: "inbox" },
    searchParams
  )
  return { ...inbox, name: mailbox.name || mailbox.address }
}

export async function getFolder(
  folderId: string,
  searchParams: InboxSearchParams
) {
  const reader = await getReader()
  const folders = await listCustomFolders(reader.mailboxes.map(({ id }) => id))
  const folder = folders.find(({ id }) => id === folderId)
  if (!folder) notFound()

  const page = await readThreads(reader, { folderId }, searchParams)
  return { ...page, name: folder.name }
}

export type ThreadPage = Awaited<ReturnType<typeof getInbox>>
