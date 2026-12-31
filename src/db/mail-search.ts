import { sql, type AnyColumn } from "drizzle-orm"

type SearchedColumns = Record<
  "senderName" | "senderAddress" | "subject" | "snippet",
  AnyColumn
>

export function mailSearchText({
  senderName,
  senderAddress,
  subject,
  snippet,
}: SearchedColumns) {
  return sql`(${senderName} || ' ' || ${senderAddress} || ' ' || ${subject} || ' ' || ${snippet})`
}
