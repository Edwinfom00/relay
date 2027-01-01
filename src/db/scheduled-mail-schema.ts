import { sql } from "drizzle-orm"
import {
  boolean,
  customType,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core"
import type {
  ScheduleFailure,
  ScheduleStatus,
} from "../modules/email/constants/scheduling"
import type { REPLY_MODES } from "../modules/inbox/constants/reading"
import { organization, user } from "./auth-schema"
import { mailMessage } from "./mail-schema"
import { mailbox } from "./mailbox-schema"

const bytes = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => "bytea",
  toDriver: (data) => Buffer.from(data),
})

export const scheduledMail = pgTable(
  "scheduled_mail",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    mailboxId: text("mailbox_id")
      .notNull()
      .references(() => mailbox.id, { onDelete: "cascade" }),
    answeredId: text("answered_id").references(() => mailMessage.id, {
      onDelete: "set null",
    }),
    mode: text("mode").$type<(typeof REPLY_MODES)[number]>(),
    to: text("to").array().notNull(),
    cc: text("cc").array().notNull(),
    bcc: text("bcc").array().notNull(),
    subject: text("subject").notNull(),
    html: text("html").notNull(),
    quotesOriginal: boolean("quotes_original").notNull(),
    outgoingHtml: text("outgoing_html").notNull(),
    snippet: text("snippet").notNull(),
    sendsAt: timestamp("sends_at").notNull(),
    localTime: text("local_time").notNull(),
    timeZone: text("time_zone").notNull(),
    status: text("status").$type<ScheduleStatus>().notNull(),
    failure: text("failure").$type<ScheduleFailure>(),
    attempts: integer("attempts").default(0).notNull(),
    nextAttemptAt: timestamp("next_attempt_at").notNull(),
    startedAt: timestamp("started_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("scheduled_mail_user_idx").on(table.userId, table.sendsAt),
    index("scheduled_mail_mailbox_idx").on(table.mailboxId),
    index("scheduled_mail_answered_idx").on(table.answeredId),
    index("scheduled_mail_due_idx")
      .on(table.nextAttemptAt)
      .where(sql`${table.status} <> 'failed'`),
  ]
)

export const scheduledMailFile = pgTable(
  "scheduled_mail_file",
  {
    id: text("id").primaryKey(),
    scheduledMailId: text("scheduled_mail_id")
      .notNull()
      .references(() => scheduledMail.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    mimeType: text("mime_type").notNull(),
    contentId: text("content_id"),
    size: integer("size").notNull(),
    data: bytes("data").notNull(),
  },
  (table) => [
    index("scheduled_mail_file_mail_idx").on(
      table.scheduledMailId,
      table.position
    ),
  ]
)
