import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import { REPLY_MODES } from "../modules/inbox/constants/reading"
import { organization, user } from "./auth-schema"
import { mailMessage } from "./mail-schema"

export const DRAFT_RECIPIENTS_MAX = 100

export const DRAFT_RECIPIENT_MAX_LENGTH = 320

export const DRAFT_SUBJECT_MAX_LENGTH = 1_000

export const DRAFT_HTML_MAX_LENGTH = 700_000

export const replyDraft = pgTable(
  "reply_draft",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    messageId: text("message_id")
      .notNull()
      .references(() => mailMessage.id, { onDelete: "cascade" }),
    mode: text("mode").$type<(typeof REPLY_MODES)[number]>().notNull(),
    to: text("to").array().notNull(),
    cc: text("cc").array().notNull(),
    bcc: text("bcc").array().notNull(),
    subject: text("subject").notNull(),
    html: text("html").notNull(),
    quotesOriginal: boolean("quotes_original").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("reply_draft_user_message_idx").on(
      table.userId,
      table.messageId
    ),
    index("reply_draft_message_idx").on(table.messageId),
  ]
)

export const draftRecipientsSchema = z
  .array(z.string().max(DRAFT_RECIPIENT_MAX_LENGTH))
  .max(DRAFT_RECIPIENTS_MAX)

export const insertReplyDraftSchema = createInsertSchema(replyDraft, {
  messageId: z.string().min(1).max(128),
  mode: z.enum(REPLY_MODES),
  to: draftRecipientsSchema,
  cc: draftRecipientsSchema,
  bcc: draftRecipientsSchema,
  subject: z.string().max(DRAFT_SUBJECT_MAX_LENGTH),
  html: z.string().max(DRAFT_HTML_MAX_LENGTH),
})
