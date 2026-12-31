"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import type { MailRule } from "@/lib/mail-rules"
import type { ThreadMark } from "@/modules/inbox/@types"
import { OPPOSITE_MARKS } from "@/modules/inbox/constants"
import {
  filterThreadsSchema,
  type FilterThreadsValues,
} from "@/modules/inbox/validators/filter-threads"
import { EMPTY_INBOX_SEARCH } from "@/modules/inbox/validators/inbox-search"

type UseFilterThreadsOptions = {
  applied: FilterThreadsValues
  onApply: (values: FilterThreadsValues) => void
  onPreview: (values: FilterThreadsValues) => void
}

type DirectField = "marks" | "period" | "mailbox" | "match"

function pickFilters({
  marks,
  period,
  firstDay,
  lastDay,
  mailbox,
  match,
  rules,
}: FilterThreadsValues): FilterThreadsValues {
  return { marks, period, firstDay, lastDay, mailbox, match, rules }
}

function dropEmptyRules(values: FilterThreadsValues): FilterThreadsValues {
  return { ...values, rules: values.rules.filter(({ value }) => value) }
}

export function countFilters({
  marks,
  period,
  mailbox,
  rules,
}: FilterThreadsValues) {
  return (
    marks.length +
    rules.filter(({ value }) => value.trim()).length +
    [period !== "any", mailbox].filter(Boolean).length
  )
}

export function useFilterThreads({
  applied,
  onApply,
  onPreview,
}: UseFilterThreadsOptions) {
  const defaultValues = pickFilters(applied)
  const form = useForm<FilterThreadsValues>({
    resolver: zodResolver(filterThreadsSchema),
    defaultValues,
    mode: "onTouched",
  })
  const rules = useFieldArray({ control: form.control, name: "rules" })
  const values = {
    ...defaultValues,
    ...useWatch({ control: form.control }),
  } as FilterThreadsValues

  function setValue<TName extends DirectField>(
    name: TName,
    value: FilterThreadsValues[TName]
  ) {
    form.setValue<DirectField>(name, value, { shouldDirty: true })
  }

  function toggleMark(mark: ThreadMark) {
    const others = values.marks.filter(
      (kept) => kept !== mark && kept !== OPPOSITE_MARKS[mark]
    )
    setValue("marks", values.marks.includes(mark) ? others : [...others, mark])
  }

  function setDays(firstDay: string, lastDay: string) {
    form.setValue("firstDay", firstDay, { shouldDirty: true })
    form.setValue("lastDay", lastDay, { shouldDirty: true })
    form.clearErrors("firstDay")
  }

  return {
    form,
    values,
    rules: rules.fields,
    count: countFilters(values),
    setValue,
    setDays,
    toggleMark,
    addRule: (field: MailRule["field"]) =>
      rules.append({ field, operator: "contains", value: "" }),
    removeRule: rules.remove,
    showApplied: () => form.reset(defaultValues),
    clear: () => form.reset(pickFilters(EMPTY_INBOX_SEARCH)),
    onSubmit: form.handleSubmit((submitted) =>
      onApply(dropEmptyRules(submitted))
    ),
    preview: () => {
      const previewed = filterThreadsSchema.safeParse(values)
      if (previewed.success) onPreview(dropEmptyRules(previewed.data))
    },
  }
}

export type FilterThreadsControls = ReturnType<typeof useFilterThreads>
