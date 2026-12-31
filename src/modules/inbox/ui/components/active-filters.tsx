"use client"

import { parseISO } from "date-fns"
import { XIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import type { InboxMailbox } from "@/modules/inbox/@types"
import type { InboxSearch } from "@/modules/inbox/validators/inbox-search"

type ActiveFiltersProps = {
  search: InboxSearch
  mailboxes: InboxMailbox[]
  onChange: (change: Partial<InboxSearch>) => void
}

type ActiveFilter = {
  id: string
  label: string
  change: Partial<InboxSearch>
}

export function ActiveFilters({
  search: { marks, period, firstDay, lastDay, mailbox, rules },
  mailboxes,
  onChange,
}: ActiveFiltersProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()
  const chosen = mailboxes.find(({ id }) => id === mailbox)
  const filters: ActiveFilter[] = marks.map((mark) => ({
    id: mark,
    label: t(`marks.${mark}`),
    change: { marks: marks.filter((kept) => kept !== mark) },
  }))
  if (period !== "any") {
    const from = firstDay && parseISO(firstDay)
    const to = lastDay ? parseISO(lastDay) : from
    filters.push({
      id: "period",
      label:
        period === "custom" && from && to
          ? format.dateTimeRange(from, to, { day: "numeric", month: "short" })
          : t(`periods.${period}`),
      change: { period: "any", firstDay: "", lastDay: "" },
    })
  }
  if (chosen) {
    filters.push({
      id: "mailbox",
      label: chosen.name || chosen.address,
      change: { mailbox: "" },
    })
  }
  rules.forEach((rule, index) => {
    filters.push({
      id: `${index}.${rule.field}.${rule.operator}.${rule.value}`,
      label: t("rules.summary", {
        field: t(`rules.fields.${rule.field}`),
        operator: t(`rules.operators.${rule.operator}`),
        value: rule.value,
      }),
      change: { rules: rules.filter((_, kept) => kept !== index) },
    })
  })
  if (filters.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-1.5">
      {filters.map(({ id, label, change }) => (
        <li
          key={id}
          className="min-w-0 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:zoom-in-95"
        >
          <Button
            variant="outline"
            size="sm"
            aria-label={t("filters.remove", { filter: label })}
            className="app-meta max-w-full rounded-md"
            onClick={() => onChange(change)}
          >
            <span className="truncate">{label}</span>
            <XIcon data-icon="inline-end" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
