"use client"

import { useCallback, useMemo } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { z } from "zod"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { rankContacts } from "@/lib/contact-search"
import type { ContactResults, KnownContact } from "@/modules/inbox/@types"
import {
  INBOX_ERROR_MESSAGES,
  SEARCH_DELAY_MS,
} from "@/modules/inbox/constants"
import {
  CONTACT_BOOK_STALE_MS,
  CONTACT_SEARCH_MIN_LENGTH,
  CONTACTS_API_ROUTE,
  SUGGESTED_CONTACTS_MAX,
} from "@/modules/inbox/constants/composing"
import { setFavoriteContactAction } from "@/modules/inbox/server/actions"

type ContactSearch = {
  query: string
  excluded: string[]
}

type ContactBook = ContactResults & {
  pinned: string[]
}

const NO_CONTACTS: KnownContact[] = []

function favoritesOf(contacts: KnownContact[]) {
  return contacts
    .filter(({ isFavorite }) => isFavorite)
    .map(({ address }) => address)
}

async function fetchContacts(
  query: string,
  signal: AbortSignal
): Promise<ContactBook> {
  const params = new URLSearchParams({ query })
  const response = await fetch(`${CONTACTS_API_ROUTE}?${params}`, { signal })
  if (!response.ok) throw new Error(String(response.status))
  const results: ContactResults = await response.json()
  return { ...results, pinned: favoritesOf(results.contacts) }
}

export function useContactBook(workspaceId: string) {
  const t = useTranslations("inbox")
  const queryClient = useQueryClient()
  const bookKey = useMemo(
    () => ["inbox", "contacts", workspaceId],
    [workspaceId]
  )
  const { data: book } = useQuery({
    queryKey: [...bookKey, ""],
    queryFn: ({ signal }) => fetchContacts("", signal),
    staleTime: CONTACT_BOOK_STALE_MS,
  })
  const contacts = book?.contacts ?? NO_CONTACTS
  const byAddress = useMemo(
    () => new Map(contacts.map((contact) => [contact.address, contact])),
    [contacts]
  )

  function markFavorite(contact: KnownContact, isFavorite: boolean) {
    queryClient.setQueriesData<ContactBook>(
      { queryKey: bookKey },
      (results) =>
        results && {
          ...results,
          contacts: results.contacts.map((known) =>
            known.address === contact.address ? { ...known, isFavorite } : known
          ),
        }
    )
    queryClient.setQueryData<ContactBook>([...bookKey, ""], (results) => {
      const isListed = results?.contacts.some(
        ({ address }) => address === contact.address
      )
      if (!results || isListed) return results
      return {
        ...results,
        contacts: [...results.contacts, { ...contact, isFavorite }],
      }
    })
  }

  async function toggleFavorite(contact: KnownContact) {
    const isFavorite = !contact.isFavorite
    markFavorite(contact, isFavorite)
    const result = await setFavoriteContactAction({
      address: contact.address,
      name: contact.name,
      isFavorite,
    }).catch(() => undefined)
    if (result?.ok) return
    markFavorite(contact, !isFavorite)
    toast.error(t(result?.message ?? INBOX_ERROR_MESSAGES.favoriteNotSaved))
  }

  const regroup = useCallback(
    () =>
      queryClient.setQueryData<ContactBook>(
        [...bookKey, ""],
        (results) =>
          results && { ...results, pinned: favoritesOf(results.contacts) }
      ),
    [queryClient, bookKey]
  )

  return {
    contacts,
    hasMore: book?.hasMore ?? false,
    pinned: book?.pinned ?? [],
    bookKey,
    findContact: (address: string) => byAddress.get(address),
    toggleFavorite,
    regroup,
  }
}

export type ContactBookControls = ReturnType<typeof useContactBook>

export function useContactSuggestions(
  { contacts, hasMore, pinned, bookKey }: ContactBookControls,
  { query, excluded }: ContactSearch
) {
  const typed = query.trim().toLowerCase()
  const searched = useDebouncedValue(typed, SEARCH_DELAY_MS)
  const { data: found } = useQuery({
    queryKey: [...bookKey, searched],
    queryFn: ({ signal }) => fetchContacts(searched, signal),
    enabled: hasMore && searched.length >= CONTACT_SEARCH_MIN_LENGTH,
    staleTime: CONTACT_BOOK_STALE_MS,
  })

  const isOffered = ({ address }: KnownContact) => !excluded.includes(address)

  if (!typed) {
    const offered = contacts.filter(isOffered)
    const favorites = offered.filter(({ address }) => pinned.includes(address))
    return {
      favorites,
      others: offered
        .filter(({ address }) => !pinned.includes(address))
        .slice(0, SUGGESTED_CONTACTS_MAX),
    }
  }

  const known = new Set(contacts.map(({ address }) => address))
  const everyone = [
    ...contacts,
    ...(found?.contacts ?? []).filter(({ address }) => !known.has(address)),
  ]
  const matches = rankContacts(everyone, typed)
    .filter(isOffered)
    .slice(0, SUGGESTED_CONTACTS_MAX)
  const isNewAddress =
    z.email().safeParse(typed).success &&
    !excluded.includes(typed) &&
    !matches.some(({ address }) => address === typed)
  return {
    favorites: [],
    others: isNewAddress
      ? [...matches, { address: typed, name: typed, isFavorite: false }]
      : matches,
  }
}
