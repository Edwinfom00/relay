import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import { organization, user } from "./auth-schema"
import { mailbox } from "./mailbox-schema"
import {
  DRAFT_HTML_MAX_LENGTH,
  DRAFT_SUBJECT_MAX_LENGTH,
  draftRecipientsSchema,
} from "./reply-draft-schema"

export const mailDraft = pgTable(
  "mail_draft",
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
    to: text("to").array().notNull(),
    cc: text("cc").array().notNull(),
    bcc: text("bcc").array().notNull(),
    subject: text("subject").notNull(),
    html: text("html").notNull(),
    snippet: text("snippet").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("mail_draft_user_updated_idx").on(table.userId, table.updatedAt),
    index("mail_draft_mailbox_idx").on(table.mailboxId),
  ]
)

export const insertMailDraftSchema = createInsertSchema(mailDraft, {
  id: z.uuid(),
  mailboxId: z.string().min(1).max(128),
  to: draftRecipientsSchema,
  cc: draftRecipientsSchema,
  bcc: draftRecipientsSchema,
  subject: z.string().max(DRAFT_SUBJECT_MAX_LENGTH),
  html: z.string().max(DRAFT_HTML_MAX_LENGTH),
})
