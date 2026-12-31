import "server-only"
import {
  and,
  eq,
  exists,
  gte,
  ilike,
  inArray,
  lt,
  not,
  or,
  sql,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"
import type { MailCategory } from "@/lib/mail-categories"
import type { MailRule } from "@/lib/mail-rules"
import type { MailFolderKind } from "@/modules/email/@types"
import { CATEGORY_FOLDERS } from "@/modules/email/constants/categories"
import { containsPattern, matchesRule } from "./thread-rules"

type ReceivedRange = {
  firstDay?: string
  lastDay?: string
  timeZone: string
}

export type ThreadFilters = {
  query?: string
  category?: MailCategory
  isUnread?: boolean
  isStarred?: boolean
  isImportant?: boolean
  isReplied?: boolean
  hasAttachments?: boolean
  sentTo?: string[]
  received?: ReceivedRange
  rules: MailRule[]
  matchesAnyRule?: boolean
}

const sibling = alias(mailMessage, "sibling")

const LISTED_ATTACHMENT = JSON.stringify([{ isInline: false }])

export const hasListedAttachment = sql<boolean>`coalesce(${mailMessage.attachments} @> ${LISTED_ATTACHMENT}::jsonb, false)`

export function isInFolder(kinds: MailFolderKind[]) {
  return exists(
    db
      .select({ id: mailFolder.id })
      .from(mailMessageFolder)
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(
          eq(mailMessageFolder.messageId, mailMessage.id),
          inArray(mailFolder.kind, kinds)
        )
      )
  )
}

export function hasThreadIn(kind: MailFolderKind) {
  return exists(
    db
      .select({ id: sibling.id })
      .from(sibling)
      .innerJoin(
        mailMessageFolder,
        eq(mailMessageFolder.messageId, sibling.id)
      )
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(
          eq(sibling.mailboxId, mailMessage.mailboxId),
          eq(sibling.providerThreadId, mailMessage.providerThreadId),
          eq(mailFolder.kind, kind)
        )
      )
  )
}

function isInCategoryFolder(providerFolderIds: string[]) {
  return exists(
    db
      .select({ id: mailFolder.id })
      .from(mailMessageFolder)
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(
          eq(mailMessageFolder.messageId, mailMessage.id),
          eq(mailFolder.kind, "category"),
          inArray(mailFolder.providerFolderId, providerFolderIds)
        )
      )
  )
}

function isInCategory(category: MailCategory) {
  if (category === "important") return isInFolder(["important"])
  if (category === "primary") {
    return not(isInCategoryFolder(Object.values(CATEGORY_FOLDERS).flat()))
  }
  return isInCategoryFolder(CATEGORY_FOLDERS[category])
}

function mentions(text: string) {
  const pattern = containsPattern(text)
  return or(
    ilike(mailMessage.senderName, pattern),
    ilike(mailMessage.senderAddress, pattern),
    ilike(mailMessage.subject, pattern),
    ilike(mailMessage.snippet, pattern)
  )
}

function isSentTo(addresses: string[]) {
  return or(
    ...addresses.map((address) => {
      const recipient = JSON.stringify({
        to: [{ address: address.toLowerCase() }],
      })
      return sql`${mailMessage.recipients} @> ${recipient}::jsonb`
    })
  )
}

function startOfDay(day: string, timeZone: string) {
  return sql`((${day}::date)::timestamp at time zone ${timeZone}) at time zone 'UTC'`
}

function startOfNextDay(day: string, timeZone: string) {
  return sql`((${day}::date + 1)::timestamp at time zone ${timeZone}) at time zone 'UTC'`
}

function isReceivedWithin({ firstDay, lastDay, timeZone }: ReceivedRange) {
  return and(
    firstDay
      ? gte(mailMessage.receivedAt, startOfDay(firstDay, timeZone))
      : undefined,
    lastDay
      ? lt(mailMessage.receivedAt, startOfNextDay(lastDay, timeZone))
      : undefined
  )
}

export function matchesFilters({
  query,
  category,
  isUnread,
  isStarred,
  isImportant,
  isReplied,
  hasAttachments,
  sentTo,
  received,
  rules,
  matchesAnyRule,
}: ThreadFilters) {
  const combine = matchesAnyRule ? or : and
  return and(
    query ? mentions(query) : undefined,
    category ? isInCategory(category) : undefined,
    isUnread === undefined ? undefined : eq(mailMessage.isUnread, isUnread),
    isStarred ? eq(mailMessage.isStarred, true) : undefined,
    isImportant ? isInCategory("important") : undefined,
    isReplied === undefined
      ? undefined
      : isReplied
        ? hasThreadIn("sent")
        : not(hasThreadIn("sent")),
    hasAttachments ? hasListedAttachment : undefined,
    sentTo ? isSentTo(sentTo) : undefined,
    received ? isReceivedWithin(received) : undefined,
    combine(...rules.map(matchesRule))
  )
}
