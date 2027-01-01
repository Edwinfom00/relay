import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core"
import type { ReplyIntent } from "../modules/email/constants/reply-needs"
import { organization, user } from "./auth-schema"
import { mailMessage } from "./mail-schema"
import { mailbox } from "./mailbox-schema"

export const mailSignal = pgTable("mail_signal", {
  messageId: text("message_id")
    .primaryKey()
    .references(() => mailMessage.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  intent: text("intent").$type<ReplyIntent>(),
  excerpt: text("excerpt"),
  isBulk: boolean("is_bulk"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const replyDecision = pgTable(
  "reply_decision",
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
    needsReply: boolean("needs_reply").notNull(),
    coversUntil: timestamp("covers_until").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.userId, table.mailboxId, table.providerThreadId],
    }),
    index("reply_decision_mailbox_idx").on(table.mailboxId),
  ]
)
