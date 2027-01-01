"use client"

import { useQuery } from "@tanstack/react-query"
import { useLocale } from "next-intl"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { InboxMailbox } from "@/modules/inbox/@types"
import { SEARCH_DELAY_MS } from "@/modules/inbox/constants"
import { RECEIVED_VIEW } from "@/modules/inbox/constants/command"
import {
  readerKeyOf,
  threadsQuery,
} from "@/modules/inbox/hooks/use-thread-results"
import {
  EMPTY_INBOX_SEARCH,
  toSearchString,
} from "@/modules/inbox/validators/inbox-search"
import type { RelayFolderValues } from "@/modules/inbox/validators/relay-folder"

export function useFolderPreview(
  { rules, matchesAnyRule, mailboxId }: RelayFolderValues,
  mailboxes: InboxMailbox[]
) {
  const locale = useLocale()
  const filledRules = rules
    .map((rule) => ({ ...rule, value: rule.value.trim() }))
    .filter(({ value }) => value)
  const hasRules = filledRules.length > 0
  const searchString = toSearchString({
    ...EMPTY_INBOX_SEARCH,
    mailbox: mailboxId,
    match: matchesAnyRule ? "any" : "all",
    rules: filledRules,
  })
  const settled = useDebouncedValue(searchString, SEARCH_DELAY_MS)
  const { data, isError } = useQuery({
    ...threadsQuery(
      RECEIVED_VIEW,
      readerKeyOf(locale, mailboxes),
      searchString
    ),
    enabled: hasRules && settled === searchString,
  })

  return {
    hasRules,
    isPending: hasRules && !data && !isError,
    hasFailed: isError && !data,
    threads: hasRules
      ? (data?.groups.flatMap(({ threads }) => threads) ?? [])
      : [],
    hasMore: !!data?.hasMore,
  }
}

export type FolderPreview = ReturnType<typeof useFolderPreview>
