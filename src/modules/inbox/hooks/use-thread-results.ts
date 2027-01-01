"use client"

import { useEffect } from "react"
import {
  queryOptions,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { useLocale } from "next-intl"
import { useRouter } from "next/navigation"
import { searchTerms } from "@/lib/search-terms"
import type {
  InboxMailbox,
  ThreadItem,
  ThreadResults,
} from "@/modules/inbox/@types"
import { THREADS_API_ROUTE } from "@/modules/inbox/constants"
import {
  toSearchString,
  type InboxSearch,
} from "@/modules/inbox/validators/inbox-search"
import {
  sectionOf,
  type ThreadView,
} from "@/modules/inbox/validators/thread-view"

type UseThreadResultsOptions = {
  view: ThreadView
  mailboxes: InboxMailbox[]
  pageSearch: InboxSearch
  pageResults: ThreadResults
  search: InboxSearch
  draft: string
}

const EMPTY_RESULTS: ThreadResults = { groups: [], hasMore: false }

async function fetchThreads(
  view: ThreadView,
  searchString: string,
  signal: AbortSignal
): Promise<ThreadResults> {
  const params = new URLSearchParams(searchString)
  params.set("kind", view.kind)
  params.set("id", view.id)
  if (view.kind === "mailbox") params.set("section", view.section)
  const response = await fetch(`${THREADS_API_ROUTE}?${params}`, { signal })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

export function readerKeyOf(locale: string, mailboxes: InboxMailbox[]) {
  return [locale, ...mailboxes.map(({ id }) => id)].join()
}

export function threadsQuery(
  view: ThreadView,
  readerKey: string,
  searchString: string
) {
  return queryOptions({
    queryKey: [
      "inbox",
      "threads",
      readerKey,
      view.kind,
      view.id,
      sectionOf(view) ?? "",
      searchString,
    ],
    queryFn: ({ signal }) => fetchThreads(view, searchString, signal),
    retry: 1,
  })
}

export function mentionsTerms(thread: ThreadItem, terms: string[]) {
  const text = [
    thread.title,
    thread.subject,
    thread.snippet,
    ...thread.bundled.flatMap(({ subject, snippet }) => [subject, snippet]),
  ]
    .join(" ")
    .toLowerCase()
  return terms.every((term) => text.includes(term))
}

function narrowResults({ groups }: ThreadResults, query: string) {
  const terms = searchTerms(query)
  if (terms.length === 0) return undefined
  const narrowed = groups
    .map(({ id, threads }) => ({
      id,
      threads: threads.filter((thread) => mentionsTerms(thread, terms)),
    }))
    .filter(({ threads }) => threads.length > 0)
  return narrowed.length > 0
    ? { groups: narrowed, hasMore: false }
    : undefined
}

export function useThreadResults({
  view,
  mailboxes,
  pageSearch,
  pageResults,
  search,
  draft,
}: UseThreadResultsOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const locale = useLocale()
  const readerKey = readerKeyOf(locale, mailboxes)
  const { kind, id } = view
  const section = sectionOf(view)
  const pageString = toSearchString(pageSearch)
  const searchString = toSearchString(search)
  const query = useQuery({
    ...threadsQuery(view, readerKey, searchString),
    initialData: searchString === pageString ? pageResults : undefined,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === readerKey ? previous : undefined,
  })

  useEffect(() => {
    const { queryKey } = threadsQuery(
      { kind, id, section } as ThreadView,
      readerKey,
      pageString
    )
    queryClient.setQueryData(queryKey, pageResults)
    void queryClient.invalidateQueries({
      queryKey: ["inbox", "threads"],
      predicate: (cached) => cached.queryKey.at(-1) !== pageString,
    })
    void queryClient.invalidateQueries({ queryKey: ["inbox", "conversation"] })
  }, [queryClient, kind, id, section, readerKey, pageString, pageResults])

  const isPending =
    draft.trim() !== search.query ||
    query.isPlaceholderData ||
    query.isPending
  const loaded = query.data ?? EMPTY_RESULTS
  const narrowed = isPending ? narrowResults(loaded, draft) : undefined

  function prefetchSearch(change: Partial<InboxSearch>) {
    void queryClient.prefetchQuery(
      threadsQuery(
        view,
        readerKey,
        toSearchString({ ...search, query: draft.trim(), ...change })
      )
    )
  }

  function retry() {
    router.refresh()
    void query.refetch()
  }

  return {
    results: narrowed ?? loaded,
    isPending,
    isOutdated: isPending && !narrowed,
    hasFailed: query.isError && !query.data,
    prefetchSearch,
    retry,
  }
}
