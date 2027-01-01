"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useLocale } from "next-intl"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { searchTerms } from "@/lib/search-terms"
import type {
  InboxMailbox,
  KnownContact,
  ThreadItem,
  ThreadResults,
} from "@/modules/inbox/@types"
import {
  RULE_VALUE_MAX_LENGTH,
  SEARCH_DELAY_MS,
} from "@/modules/inbox/constants"
import {
  EVERYWHERE_VIEW,
  FOUND_PEOPLE_MAX,
  FOUND_THREADS_MAX,
  THREAD_SEARCH_MIN_LENGTH,
} from "@/modules/inbox/constants/command"
import {
  useContactBook,
  useContactSuggestions,
} from "@/modules/inbox/hooks/use-contact-book"
import {
  mentionsTerms,
  readerKeyOf,
  threadsQuery,
} from "@/modules/inbox/hooks/use-thread-results"
import {
  EMPTY_INBOX_SEARCH,
  toSearchString,
} from "@/modules/inbox/validators/inbox-search"

type UseCommandSearchOptions = {
  workspaceId: string
  mailboxes: InboxMailbox[]
  query: string
  person: KnownContact | null
}

const DRAFTS_VIEW_ID = "drafts"

const NO_ADDRESSES: string[] = []

function newestFirst(threads: ThreadItem[]) {
  const byId = new Map(threads.map((thread) => [thread.id, thread]))
  return [...byId.values()]
    .sort((first, second) => second.receivedAt.localeCompare(first.receivedAt))
    .slice(0, FOUND_THREADS_MAX)
}

export function useCommandSearch({
  workspaceId,
  mailboxes,
  query,
  person,
}: UseCommandSearchOptions) {
  const locale = useLocale()
  const queryClient = useQueryClient()
  const readerKey = readerKeyOf(locale, mailboxes)
  const typed = query.trim()
  const settled = useDebouncedValue(typed, SEARCH_DELAY_MS)
  const canSearch =
    mailboxes.length > 0 &&
    (!!person || typed.length >= THREAD_SEARCH_MIN_LENGTH)

  const searchString = toSearchString({
    ...EMPTY_INBOX_SEARCH,
    query: typed,
    rules: person
      ? [
          {
            field: "from",
            operator: "is",
            value: person.address.slice(0, RULE_VALUE_MAX_LENGTH),
          },
        ]
      : [],
  })
  const { data, isError, refetch } = useQuery({
    ...threadsQuery(EVERYWHERE_VIEW, readerKey, searchString),
    enabled: canSearch && settled === typed,
  })

  const book = useContactBook(workspaceId)
  const { others } = useContactSuggestions(book, {
    query: typed,
    excluded: NO_ADDRESSES,
  })

  function findLoadedThreads() {
    const terms = searchTerms(typed)
    return queryClient
      .getQueriesData<ThreadResults>({
        queryKey: ["inbox", "threads", readerKey],
        predicate: ({ queryKey }) => !queryKey.includes(DRAFTS_VIEW_ID),
      })
      .flatMap(([, results]) => results?.groups ?? [])
      .flatMap(({ threads }) => threads)
      .filter(
        (thread) =>
          (!person || thread.person === person.name) &&
          mentionsTerms(thread, terms)
      )
  }

  const hasFailed = canSearch && isError && !data
  const isPending = canSearch && !data && !hasFailed

  return {
    threads:
      typed || person
        ? newestFirst(
            canSearch && data
              ? data.groups.flatMap(({ threads }) => threads)
              : findLoadedThreads()
          )
        : [],
    people:
      typed && !person
        ? others
            .filter(
              ({ address }) =>
                address !== typed.toLowerCase() || !!book.findContact(address)
            )
            .slice(0, FOUND_PEOPLE_MAX)
        : [],
    searchString,
    isPending,
    hasFailed,
    retry: () => void refetch(),
  }
}
