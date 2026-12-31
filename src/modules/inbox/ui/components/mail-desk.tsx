"use client"

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { InboxMailbox, ThreadGroup } from "@/modules/inbox/@types"
import { useInboxSearch } from "@/modules/inbox/hooks/use-inbox-search"
import { useOpenThread } from "@/modules/inbox/hooks/use-open-thread"
import { useThreadSelection } from "@/modules/inbox/hooks/use-thread-selection"
import {
  toSearchString,
  type InboxSearch,
} from "@/modules/inbox/validators/inbox-search"
import { ActiveFilters } from "./active-filters"
import { CategoryTabs } from "./category-tabs"
import { FilterThreadsDialog } from "./filter-threads-dialog"
import { InboxEmpty } from "./inbox-empty"
import { InboxFrame } from "./inbox-frame"
import { ListHeader } from "./list-header"
import { LIST_PANEL_CLASS_NAME, MailPanel } from "./mail-panel"
import { ReadingPanel } from "./reading-panel"
import { SelectionHeader } from "./selection-header"
import { SyncDialog } from "./sync-dialog"
import { ThreadList } from "./thread-list"
import { ThreadSearch } from "./thread-search"

type MailDeskProps = {
  title: string
  emptyTitle: string
  emptyDescription: string
  appliedSearch: InboxSearch
  mailboxes: InboxMailbox[]
  groups: ThreadGroup[]
  hasMore: boolean
  hasCategories: boolean
}

export function MailDesk({
  title,
  emptyTitle,
  emptyDescription,
  appliedSearch,
  mailboxes,
  groups,
  hasMore,
  hasCategories,
}: MailDeskProps) {
  const t = useTranslations("inbox")
  const threads = groups.flatMap((group) => group.threads)
  const reading = useOpenThread(threads)
  const selection = useThreadSelection(threads)
  const { search, draft, isPending, changeSearch, changeQuery, clearSearch } =
    useInboxSearch(appliedSearch)
  const isFiltered = toSearchString(appliedSearch) !== ""

  return (
    <InboxFrame>
      <MailPanel
        aria-label={title}
        className={cn(
          LIST_PANEL_CLASS_NAME,
          reading.thread && "max-lg:hidden"
        )}
      >
        {selection.isSelecting ? (
          <SelectionHeader selection={selection} />
        ) : (
          <ListHeader
            title={title}
            canSelect={threads.length > 0}
            onSelect={selection.startSelecting}
          >
            {mailboxes.length > 0 && <SyncDialog mailboxes={mailboxes} />}
            <FilterThreadsDialog
              search={search}
              mailboxes={mailboxes}
              onChange={changeSearch}
            />
          </ListHeader>
        )}
        <div className="flex shrink-0 flex-col gap-3 px-4 pt-4 pb-3">
          <ThreadSearch
            value={draft}
            isPending={isPending}
            onChange={changeQuery}
          />
          {hasCategories && (
            <CategoryTabs
              selected={search.category}
              onSelect={(category) => changeSearch({ category })}
            />
          )}
          <ActiveFilters
            search={search}
            mailboxes={mailboxes}
            onChange={changeSearch}
          />
        </div>
        <div
          aria-busy={isPending}
          className={cn(
            "flex min-h-0 flex-1 flex-col overflow-y-auto pt-2 transition-opacity duration-200",
            threads.length > 0 && "mask-b-from-[calc(100%-2.5rem)]",
            isPending && "opacity-60"
          )}
        >
          {threads.length > 0 ? (
            <ThreadList
              groups={groups}
              hasMore={hasMore}
              reading={reading}
              selection={selection}
            />
          ) : (
            <InboxEmpty
              title={isFiltered ? t("filters.emptyTitle") : emptyTitle}
              description={
                isFiltered ? t("filters.emptyDescription") : emptyDescription
              }
              hasMailbox={mailboxes.length > 0}
            >
              {isFiltered && mailboxes.length > 0 && (
                <Button
                  variant="outline"
                  className="rounded-md"
                  onClick={clearSearch}
                >
                  {t("filters.clear")}
                </Button>
              )}
            </InboxEmpty>
          )}
        </div>
      </MailPanel>
      <ReadingPanel reading={reading} />
    </InboxFrame>
  )
}
