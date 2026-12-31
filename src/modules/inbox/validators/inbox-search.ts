import { z } from "zod"
import type { MailRule } from "@/lib/mail-rules"
import { INBOX_CATEGORIES, SEARCH_MAX_LENGTH } from "@/modules/inbox/constants"
import { filterFields, ruleSchema } from "./filter-threads"

const LIST_SEPARATOR = ","

const RULE_SEPARATOR = "."

function readRule(text: unknown) {
  const [field, operator, ...value] = String(text).split(RULE_SEPARATOR)
  const rule = ruleSchema.safeParse({
    field,
    operator,
    value: value.join(RULE_SEPARATOR),
  })
  return rule.success && rule.data.value ? [rule.data] : []
}

function writeRule({ field, operator, value }: MailRule) {
  return [field, operator, value].join(RULE_SEPARATOR)
}

export const inboxSearchSchema = z.object({
  query: z.string().trim().max(SEARCH_MAX_LENGTH).catch(""),
  category: z.enum(INBOX_CATEGORIES).catch("all"),
  marks: z
    .preprocess(
      (value) =>
        typeof value === "string" ? value.split(LIST_SEPARATOR) : value,
      filterFields.marks
    )
    .catch([]),
  period: filterFields.period.catch("any"),
  firstDay: filterFields.firstDay.catch(""),
  lastDay: filterFields.lastDay.catch(""),
  mailbox: filterFields.mailbox.catch(""),
  match: filterFields.match.catch("all"),
  rules: z
    .preprocess(
      (value) => (value === undefined ? [] : [value].flat().flatMap(readRule)),
      filterFields.rules
    )
    .catch([]),
})

export type InboxSearch = z.infer<typeof inboxSearchSchema>

export const EMPTY_INBOX_SEARCH: InboxSearch = inboxSearchSchema.parse({})

export function readSearchParams(params: URLSearchParams) {
  return Object.fromEntries(
    [...new Set(params.keys())].map((name) => {
      const values = params.getAll(name)
      return [name, values.length > 1 ? values : values[0]]
    })
  )
}

export function readSearch(params: unknown): InboxSearch {
  return inboxSearchSchema.parse(params)
}

export function withKnownMailbox(
  search: InboxSearch,
  mailboxes: { id: string }[]
): InboxSearch {
  const isKnown = mailboxes.some(({ id }) => id === search.mailbox)
  return isKnown ? search : { ...search, mailbox: "" }
}

export function toSearchString(search: InboxSearch) {
  const params = new URLSearchParams()
  if (search.query) params.set("query", search.query)
  if (search.category !== "all") params.set("category", search.category)
  if (search.marks.length > 0) {
    params.set("marks", search.marks.join(LIST_SEPARATOR))
  }
  if (search.period !== "any") params.set("period", search.period)
  if (search.period === "custom") {
    if (search.firstDay) params.set("firstDay", search.firstDay)
    if (search.lastDay) params.set("lastDay", search.lastDay)
  }
  if (search.mailbox) params.set("mailbox", search.mailbox)
  if (search.rules.length > 1 && search.match === "any") {
    params.set("match", search.match)
  }
  search.rules.forEach((rule) => params.append("rules", writeRule(rule)))
  const text = params.toString()
  return text && `?${text}`
}
