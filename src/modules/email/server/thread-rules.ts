import "server-only"
import { and, ilike, not, or, sql, type SQL } from "drizzle-orm"
import { mailMessage } from "@/db/mail-schema"
import type { MailRule } from "@/lib/mail-rules"

function escapePattern(text: string) {
  return text.replace(/[\\%_]/g, "\\$&")
}

export function containsPattern(text: string) {
  return `%${escapePattern(text)}%`
}

const RULE_PATTERNS: Record<MailRule["operator"], (text: string) => string> = {
  contains: containsPattern,
  excludes: containsPattern,
  is: escapePattern,
  startsWith: (text) => `${escapePattern(text)}%`,
}

const RULE_MATCHES: Record<
  MailRule["field"],
  (pattern: string) => SQL | undefined
> = {
  from: (pattern) =>
    or(
      ilike(mailMessage.senderName, pattern),
      ilike(mailMessage.senderAddress, pattern)
    ),
  to: (pattern) =>
    sql`exists (select 1 from jsonb_array_elements((${mailMessage.recipients} -> 'to') || (${mailMessage.recipients} -> 'cc')) as contact where contact ->> 'name' ilike ${pattern} or contact ->> 'address' ilike ${pattern})`,
  subject: (pattern) => ilike(mailMessage.subject, pattern),
  text: (pattern) =>
    ilike(
      sql`coalesce(${mailMessage.textBody}, ${mailMessage.snippet})`,
      pattern
    ),
  attachment: (pattern) =>
    sql`exists (select 1 from jsonb_array_elements(coalesce(${mailMessage.attachments}, '[]'::jsonb)) as file where file ->> 'name' ilike ${pattern})`,
}

function matchesRule({ field, operator, value }: MailRule) {
  const match = RULE_MATCHES[field](RULE_PATTERNS[operator](value))
  return match && operator === "excludes" ? not(match) : match
}

export function matchesRules(rules: MailRule[], matchesAny = false) {
  const combine = matchesAny ? or : and
  return combine(...rules.map(matchesRule))
}
