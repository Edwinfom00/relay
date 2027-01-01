import "server-only"
import { and, asc, desc, eq, inArray, notInArray, sql } from "drizzle-orm"
import { db } from "@/db"
import { favoriteContact } from "@/db/favorite-contact-schema"
import { mailMessage } from "@/db/mail-schema"
import { searchTerms } from "@/lib/search-terms"
import {
  AUTOMATED_ADDRESS_PATTERN,
  CONTACT_FADING_DAYS,
  CONTACT_MAILS_MAX,
  FAVORITE_CONTACTS_MAX,
  WRITTEN_CONTACT_WEIGHT,
} from "@/modules/email/constants"
import { containsPattern } from "./thread-rules"

type OwnMailbox = {
  id: string
  address: string
}

type ContactSearch = {
  query: string
  limit: number
}

type ContactOwner = {
  userId: string
  workspaceId: string
}

type Contact = {
  address: string
  name: string
}

export async function listContacts(
  mailboxes: OwnMailbox[],
  { query, limit }: ContactSearch
): Promise<Contact[]> {
  if (mailboxes.length === 0) return []
  const ownAddresses = mailboxes.map(({ address }) => address.toLowerCase())
  const mailboxIds = mailboxes.map(({ id }) => id)
  const terms = searchTerms(query)

  const recent = db
    .select({
      senderName: mailMessage.senderName,
      senderAddress: mailMessage.senderAddress,
      recipients: mailMessage.recipients,
      receivedAt: mailMessage.receivedAt,
    })
    .from(mailMessage)
    .where(inArray(mailMessage.mailboxId, mailboxIds))
    .orderBy(desc(mailMessage.receivedAt))
  const mails = (
    terms.length > 0 ? recent : recent.limit(CONTACT_MAILS_MAX)
  ).as("mails")

  const people = db
    .select({
      person:
        sql`jsonb_array_elements((${mails.recipients} -> 'to') || (${mails.recipients} -> 'cc') || jsonb_build_object('name', ${mails.senderName}, 'address', ${mails.senderAddress}))`.as(
          "person"
        ),
      receivedAt: mails.receivedAt,
      isWritten: sql<boolean>`${inArray(
        sql`lower(${mails.senderAddress})`,
        ownAddresses
      )}`.as("is_written"),
    })
    .from(mails)
    .as("people")

  const named = db
    .select({
      address: sql<string>`lower(trim(${people.person} ->> 'address'))`.as(
        "address"
      ),
      name: sql<string>`trim(coalesce(${people.person} ->> 'name', ''))`.as(
        "name"
      ),
      receivedAt: people.receivedAt,
      isWritten: people.isWritten,
    })
    .from(people)
    .as("named")

  const age = sql`greatest(extract(epoch from now()::timestamp - ${named.receivedAt}), 0) / 86400`
  const familiarity = sql`sum((case when ${named.isWritten} then ${WRITTEN_CONTACT_WEIGHT}::int else 1 end) / (1 + ${age} / ${CONTACT_FADING_DAYS}::int))`

  return db
    .select({
      address: named.address,
      name: sql<string>`coalesce((array_agg(${named.name} order by ${named.receivedAt} desc) filter (where ${named.name} <> '' and lower(${named.name}) <> ${named.address}))[1], '')`,
    })
    .from(named)
    .where(
      and(
        sql`${named.address} like '%_@_%'`,
        notInArray(named.address, ownAddresses),
        ...terms.map(
          (term) =>
            sql`(${named.name} || ' ' || ${named.address}) ilike ${containsPattern(term)}`
        )
      )
    )
    .groupBy(named.address)
    .having(
      sql`bool_or(${named.isWritten}) or ${named.address} !~ ${AUTOMATED_ADDRESS_PATTERN}`
    )
    .orderBy(
      desc(sql`bool_or(${named.isWritten})`),
      desc(familiarity),
      asc(named.address)
    )
    .limit(limit)
}

export async function listFavoriteContacts({
  userId,
  workspaceId,
}: ContactOwner): Promise<Contact[]> {
  return db
    .select({ address: favoriteContact.address, name: favoriteContact.name })
    .from(favoriteContact)
    .where(
      and(
        eq(favoriteContact.userId, userId),
        eq(favoriteContact.workspaceId, workspaceId)
      )
    )
    .orderBy(asc(favoriteContact.createdAt))
    .limit(FAVORITE_CONTACTS_MAX)
}

export async function addFavoriteContact(
  owner: ContactOwner,
  contact: Contact
) {
  await db
    .insert(favoriteContact)
    .values({ ...owner, ...contact })
    .onConflictDoNothing()
}

export async function removeFavoriteContact(
  { userId, workspaceId }: ContactOwner,
  address: string
) {
  await db
    .delete(favoriteContact)
    .where(
      and(
        eq(favoriteContact.userId, userId),
        eq(favoriteContact.workspaceId, workspaceId),
        eq(favoriteContact.address, address)
      )
    )
}
