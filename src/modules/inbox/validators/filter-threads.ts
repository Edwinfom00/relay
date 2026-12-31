import { z } from "zod"
import { MAIL_RULE_FIELDS, MAIL_RULE_OPERATORS } from "@/lib/mail-rules"
import {
  INBOX_ERROR_MESSAGES,
  RULE_MATCHES,
  RULE_VALUE_MAX_LENGTH,
  RULES_MAX,
  THREAD_MARKS,
  THREAD_PERIODS,
} from "@/modules/inbox/constants"

const MAILBOX_ID_MAX_LENGTH = 128

export const ruleSchema = z.object({
  field: z.enum(MAIL_RULE_FIELDS),
  operator: z.enum(MAIL_RULE_OPERATORS),
  value: z
    .string()
    .trim()
    .max(RULE_VALUE_MAX_LENGTH, INBOX_ERROR_MESSAGES.ruleTooLong),
})

const daySchema = z.union([z.literal(""), z.iso.date()])

export const filterFields = {
  marks: z.array(z.enum(THREAD_MARKS)),
  period: z.enum(THREAD_PERIODS),
  firstDay: daySchema,
  lastDay: daySchema,
  mailbox: z.string().max(MAILBOX_ID_MAX_LENGTH),
  match: z.enum(RULE_MATCHES),
  rules: z.array(ruleSchema).max(RULES_MAX),
}

export const filterThreadsSchema = z
  .object(filterFields)
  .refine(({ period, firstDay }) => period !== "custom" || !!firstDay, {
    path: ["firstDay"],
    error: INBOX_ERROR_MESSAGES.datesMissing,
  })

export type FilterThreadsValues = z.infer<typeof filterThreadsSchema>
