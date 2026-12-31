export const MAIL_RULE_FIELDS = [
  "from",
  "to",
  "subject",
  "text",
  "attachment",
] as const

export const MAIL_RULE_OPERATORS = [
  "contains",
  "excludes",
  "is",
  "startsWith",
] as const

export type MailRule = {
  field: (typeof MAIL_RULE_FIELDS)[number]
  operator: (typeof MAIL_RULE_OPERATORS)[number]
  value: string
}
