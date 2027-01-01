"use client"

import { FolderPenIcon, MailPlusIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { Button, buttonVariants } from "@/components/ui/button"
import { openFolderDialog } from "@/hooks/use-folder-dialog"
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
import { ReaderTimeZone } from "@/modules/inbox/hooks/use-reader-time-zone"
import { useThreadSelection } from "@/modules/inbox/hooks/use-thread-selection"
import {
  toSearchString,
  type InboxSearch,
} from "@/modules/inbox/validators/inbox-search"
import {
  sectionOf,
  type ThreadView,
} from "@/modules/inbox/validators/thread-view"
import { ActiveFilters } from "./active-filters"
import { AnsweredPostmark } from "./answered-postmark"
import { CategoryTabs } from "./category-tabs"
import { ClockPostmark } from "./clock-postmark"
import { DraftList } from "./draft-list"
import { FilterThreadsDialog } from "./filter-threads-dialog"
import { InboxEmpty } from "./inbox-empty"
import { InboxFrame } from "./inbox-frame"
import { ListHeader } from "./list-header"
import { LIST_PANEL_CLASS_NAME, MailPanel } from "./mail-panel"
import { MailboxPicker } from "./mailbox-picker"
import { PanelButton } from "./panel-button"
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
  everyMailbox: InboxMailbox[]
  isRelayFolder: boolean
  hasCategories: boolean
  timeZone?: string
}

const EMPTY_CLOCK = "2027-01-01T18:00"

export function MailDesk({
  title,
  emptyTitle,
  emptyDescription,
  view,
  pageSearch,
  pageResults,
  drafts,
  mailboxes,
  everyMailbox,
  isRelayFolder,
  hasCategories,
  timeZone,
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
  const section = sectionOf(view)
  const shownMailboxId = view.kind === "mailbox" ? view.id : search.mailbox
  const taggedMailboxes =
    mailboxes.length > 1 && !shownMailboxId ? mailboxes : []
  const isFiltered = toSearchString(search) !== "" || draft.trim() !== ""

  return (
    <ReaderTimeZone value={timeZone}>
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
              detail={
                section &&
                everyMailbox.length > 1 && (
                  <MailboxPicker
                    section={section}
                    selectedId={shownMailboxId}
                    mailboxes={everyMailbox}
                  />
                )
              }
              canSelect={threads.length > 0}
              onSelect={selection.startSelecting}
            >
              {isRelayFolder && (
                <PanelButton
                  label={t("folderForm.edit")}
                  onClick={() =>
                    openFolderDialog({ kind: "edit", folderId: view.id })
                  }
                >
                  <FolderPenIcon />
                </PanelButton>
              )}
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
            {listedDrafts.length > 0 && (
              <DraftList
                drafts={listedDrafts}
                taggedMailboxes={taggedMailboxes}
              />
            )}
            {threads.length > 0 ? (
              <ThreadList
                groups={groups}
                hasMore={hasMore}
                hasEntrance={!isFiltered}
                reading={reading}
                selection={selection}
                taggedMailboxes={taggedMailboxes}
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
                art={
                  isFiltered ? undefined : section === "needs-reply" ? (
                    <AnsweredPostmark />
                  ) : section === "snoozed" ? (
                    <ClockPostmark
                      localTime={EMPTY_CLOCK}
                      className="h-20 w-36"
                    />
                  ) : undefined
                }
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
    </ReaderTimeZone>
  )
}
