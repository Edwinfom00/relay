import { sql } from "drizzle-orm"
import {
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core"
import { organization, user } from "./auth-schema"
import { mailbox } from "./mailbox-schema"

export const snoozedThread = pgTable(
  "snoozed_thread",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    mailboxId: text("mailbox_id")
      .notNull()
      .references(() => mailbox.id, { onDelete: "cascade" }),
    providerThreadId: text("provider_thread_id").notNull(),
    wakesAt: timestamp("wakes_at").notNull(),
    announcedAt: timestamp("announced_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.userId, table.mailboxId, table.providerThreadId],
    }),
    index("snoozed_thread_mailbox_idx").on(
      table.mailboxId,
      table.providerThreadId
    ),
    index("snoozed_thread_due_idx")
      .on(table.wakesAt)
      .where(sql`${table.announcedAt} is null`),
  ]
)
