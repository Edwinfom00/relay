"use client"

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react"
import { usePathname, useRouter } from "next/navigation"
import { SEARCH_DELAY_MS } from "@/modules/inbox/constants"
import {
  EMPTY_INBOX_SEARCH,
  toSearchString,
  type InboxSearch,
} from "@/modules/inbox/validators/inbox-search"

export function useInboxSearch(appliedSearch: InboxSearch) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useOptimistic(appliedSearch)
  const [draft, setDraft] = useState(appliedSearch.query)
  const [sentQuery, setSentQuery] = useState(appliedSearch.query)
  const [seenQuery, setSeenQuery] = useState(appliedSearch.query)
  const delay = useRef<number>(undefined)

  if (seenQuery !== appliedSearch.query) {
    setSeenQuery(appliedSearch.query)
    if (!isPending && appliedSearch.query !== sentQuery) {
      setSentQuery(appliedSearch.query)
      setDraft(appliedSearch.query)
    }
  }

  useEffect(() => () => window.clearTimeout(delay.current), [])

  function sendSearch(next: InboxSearch) {
    window.clearTimeout(delay.current)
    setSentQuery(next.query)
    startTransition(() => {
      setSearch(next)
      router.replace(`${pathname}${toSearchString(next)}`, { scroll: false })
    })
  }

  function changeSearch(change: Partial<InboxSearch>) {
    sendSearch({ ...search, query: draft.trim(), ...change })
  }

  function changeQuery(query: string) {
    setDraft(query)
    window.clearTimeout(delay.current)
    delay.current = window.setTimeout(
      () => sendSearch({ ...search, query: query.trim() }),
      SEARCH_DELAY_MS
    )
  }

  function clearSearch() {
    setDraft("")
    sendSearch(EMPTY_INBOX_SEARCH)
  }

  return { search, draft, isPending, changeSearch, changeQuery, clearSearch }
}

export type InboxSearchControls = ReturnType<typeof useInboxSearch>
