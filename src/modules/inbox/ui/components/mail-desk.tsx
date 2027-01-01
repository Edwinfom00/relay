"use client"

import { MailPlusIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { Button, buttonVariants } from "@/components/ui/button"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"
import { cn } from "@/lib/utils"
import { setupUrl } from "@/lib/workspace-setup"
import { searchTerms } from "@/lib/search-terms"
import type {
  InboxMailbox,
  ThreadItem,
  ThreadResults,
} from "@/modules/inbox/@types"
import { useInboxSearch } from "@/modules/inbox/hooks/use-inbox-search"
import { useOpenThread } from "@/modules/inbox/hooks/use-open-thread"
import {
  mentionsTerms,
  useThreadResults,
} from "@/modules/inbox/hooks/use-thread-results"
import { useThreadSelection } from "@/modules/inbox/hooks/use-thread-selection"
import {
  toSearchString,
  type InboxSearch,
} from "@/modules/inbox/validators/inbox-search"
import type { ThreadView } from "@/modules/inbox/validators/thread-view"
import { ActiveFilters } from "./active-filters"
import { CategoryTabs } from "./category-tabs"
import { DraftList } from "./draft-list"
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
  view: ThreadView
  pageSearch: InboxSearch
  pageResults: ThreadResults
  drafts: ThreadItem[]
  mailboxes: InboxMailbox[]
  hasCategories: boolean
}

export function MailDesk({
  title,
  emptyTitle,
  emptyDescription,
  view,
  pageSearch,
  pageResults,
  drafts,
  mailboxes,
  hasCategories,
}: MailDeskProps) {
  const t = useTranslations("inbox")
  const { search, draft, changeSearch, changeQuery, submitQuery, clearSearch } =
    useInboxSearch(mailboxes)
  const { results, isPending, isOutdated, hasFailed, prefetchSearch, retry } =
    useThreadResults({
      view,
      mailboxes,
      pageSearch,
      pageResults,
      search,
      draft,
    })
  const { groups, hasMore } = results
  const threads = groups.flatMap((group) => group.threads)
  const reading = useOpenThread(threads)
  const selection = useThreadSelection(threads)
  const showsDrafts =
    !selection.isSelecting && toSearchString({ ...search, query: "" }) === ""
  const listedDrafts = showsDrafts
    ? drafts.filter((item) => mentionsTerms(item, searchTerms(draft)))
    : []
  const isFiltered = toSearchString(search) !== "" || draft.trim() !== ""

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
              onPreview={prefetchSearch}
            />
          </ListHeader>
        )}
        <div className="flex shrink-0 flex-col gap-3 px-4 pt-4 pb-3">
          <ThreadSearch
            value={draft}
            isPending={isPending}
            onChange={changeQuery}
            onSubmit={submitQuery}
          />
          {hasCategories && (
            <CategoryTabs
              selected={search.category}
              onSelect={(category) => changeSearch({ category })}
              onPreview={(category) => prefetchSearch({ category })}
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
            threads.length + listedDrafts.length > 0 && "mask-b-from-[calc(100%-2.5rem)]",
            isOutdated && "opacity-60"
          )}
        >
          {listedDrafts.length > 0 && <DraftList drafts={listedDrafts} />}
          {threads.length > 0 ? (
            <ThreadList
              groups={groups}
              hasMore={hasMore}
              hasEntrance={!isFiltered}
              reading={reading}
              selection={selection}
            />
          ) : listedDrafts.length > 0 ? null : hasFailed ? (
            <InboxEmpty
              hasMailbox
              title={t("search.failedTitle")}
              description={t("search.failedDescription")}
            >
              <Button variant="outline" className="rounded-md" onClick={retry}>
                {t("search.retry")}
              </Button>
            </InboxEmpty>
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
              {mailboxes.length === 0 && (
                <Link
                  href={setupUrl(MAIL_SECTION_ROUTES.inbox, {
                    setup: "connect",
                  })}
                  className={cn(buttonVariants(), "rounded-md")}
                >
                  <MailPlusIcon data-icon="inline-start" />
                  {t("connectMailbox")}
                </Link>
              )}
            </InboxEmpty>
          )}
        </div>
      </MailPanel>
      <ReadingPanel reading={reading} />
    </InboxFrame>
  )
}
