"use client"

import { useState } from "react"
import { SlidersHorizontalIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { InboxMailbox } from "@/modules/inbox/@types"
import {
  countFilters,
  useFilterThreads,
} from "@/modules/inbox/hooks/use-filter-threads"
import type { InboxSearch } from "@/modules/inbox/validators/inbox-search"
import { FilterThreadsForm } from "./filter-threads-form"
import { PanelButton } from "./panel-button"

type FilterThreadsDialogProps = {
  search: InboxSearch
  mailboxes: InboxMailbox[]
  onChange: (change: Partial<InboxSearch>) => void
  onPreview: (change: Partial<InboxSearch>) => void
}

export function FilterThreadsDialog({
  search,
  mailboxes,
  onChange,
  onPreview,
}: FilterThreadsDialogProps) {
  const t = useTranslations("inbox.filters")
  const [isOpen, setIsOpen] = useState(false)
  const filters = useFilterThreads({
    applied: search,
    onPreview,
    onApply: (values) => {
      onChange(values)
      setIsOpen(false)
    },
  })
  const count = countFilters(search)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <PanelButton
        label={count > 0 ? t("openActive", { count }) : t("open")}
        aria-haspopup="dialog"
        onClick={() => {
          filters.showApplied()
          setIsOpen(true)
        }}
      >
        <SlidersHorizontalIcon />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 size-2 rounded-full bg-secondary ring-2 ring-background dark:md:ring-card"
          />
        )}
      </PanelButton>
      <DialogContent className="flex max-h-[calc(100svh-2rem)] flex-col gap-0 overflow-hidden rounded-md p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 gap-1.5 px-6 pt-6 pb-5 pr-12">
          <DialogTitle className="app-title">{t("title")}</DialogTitle>
          <DialogDescription className="app-body">
            {t("description")}
          </DialogDescription>
        </DialogHeader>
        <FilterThreadsForm {...filters} mailboxes={mailboxes} />
      </DialogContent>
    </Dialog>
  )
}
