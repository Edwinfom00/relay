import { sql } from "drizzle-orm"
import {
  boolean,
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import type {
  MailAttachment,
  MailDetail,
  MailFolderKind,
  MailRecipients,
} from "../modules/email/@types"
import { organization } from "./auth-schema"
import { mailSearchText } from "./mail-search"
import { mailbox } from "./mailbox-schema"

export const mailFolder = pgTable(
  "mail_folder",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    mailboxId: text("mailbox_id")
      .notNull()
      .references(() => mailbox.id, { onDelete: "cascade" }),
    providerFolderId: text("provider_folder_id").notNull(),
    kind: text("kind").$type<MailFolderKind>().notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("mail_folder_provider_idx").on(
      table.mailboxId,
      table.providerFolderId
    ),
  ]
)

export const mailMessage = pgTable(
  "mail_message",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    mailboxId: text("mailbox_id")
      .notNull()
      .references(() => mailbox.id, { onDelete: "cascade" }),
    providerMessageId: text("provider_message_id").notNull(),
    providerThreadId: text("provider_thread_id").notNull(),
    internetMessageId: text("internet_message_id"),
    detail: text("detail").$type<MailDetail>().notNull(),
    subject: text("subject").notNull(),
    snippet: text("snippet").notNull(),
    senderName: text("sender_name").notNull(),
    senderAddress: text("sender_address").notNull(),
    recipients: jsonb("recipients").$type<MailRecipients>().notNull(),
    textBody: text("text_body"),
    attachments: jsonb("attachments").$type<MailAttachment[]>(),
    isUnread: boolean("is_unread").notNull(),
    isStarred: boolean("is_starred").notNull(),
    receivedAt: timestamp("received_at").notNull(),
    syncedAt: timestamp("synced_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("mail_message_provider_idx").on(
      table.mailboxId,
      table.providerMessageId
    ),
    index("mail_message_received_idx").on(table.mailboxId, table.receivedAt),
    index("mail_message_thread_idx").on(
      table.mailboxId,
      table.providerThreadId
    ),
    index("mail_message_search_idx").using(
      "gin",
      sql`${mailSearchText(table)} gin_trgm_ops`
    ),
  ]
)

export const mailMessageFolder = pgTable(
  "mail_message_folder",
  {
    messageId: text("message_id")
      .notNull()
      .references(() => mailMessage.id, { onDelete: "cascade" }),
    folderId: text("folder_id")
      .notNull()
      .references(() => mailFolder.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.messageId, table.folderId] }),
    index("mail_message_folder_folder_idx").on(table.folderId),
  ]
)
