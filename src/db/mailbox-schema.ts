import { sql } from "drizzle-orm"
import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import type { MailProvider } from "../components/shared/mail-provider-icon"
import type {
  MailboxAction,
  MailboxStatus,
  SyncPhase,
  SyncStatus,
} from "../modules/accounts/constants"
import { organization, user } from "./auth-schema"

export const MAILBOX_NAME_MAX_LENGTH = 40

export const mailbox = pgTable(
  "mailbox",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    connectedBy: text("connected_by")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    address: text("address").notNull(),
    provider: text("provider").$type<MailProvider>().notNull(),
    name: text("name"),
    status: text("status").$type<MailboxStatus>().default("active").notNull(),
    importsOlderMail: boolean("imports_older_mail").default(true).notNull(),
    syncCursor: text("sync_cursor"),
    nextCheckAt: timestamp("next_check_at"),
    mailChangedAt: timestamp("mail_changed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("mailbox_workspace_address_idx").on(
      table.workspaceId,
      table.address
    ),
  ]
)

export const mailboxPermission = pgTable(
  "mailbox_permission",
  {
    mailboxId: text("mailbox_id")
      .notNull()
      .references(() => mailbox.id, { onDelete: "cascade" }),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    action: text("action").$type<MailboxAction>().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.mailboxId, table.userId, table.action] }),
  ]
)

export const mailboxCredential = pgTable("mailbox_credential", {
  mailboxId: text("mailbox_id")
    .primaryKey()
    .references(() => mailbox.id, { onDelete: "cascade" }),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  sealedSecret: text("sealed_secret").notNull(),
  keyVersion: integer("key_version").notNull(),
  scopes: text("scopes").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const mailboxConnectionAttempt = pgTable("mailbox_connection_attempt", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  attempts: integer("attempts").notNull(),
  windowStartedAt: timestamp("window_started_at").notNull(),
})

export const syncRun = pgTable(
  "sync_run",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    mailboxId: text("mailbox_id")
      .notNull()
      .references(() => mailbox.id, { onDelete: "cascade" }),
    status: text("status").$type<SyncStatus>().notNull(),
    phase: text("phase").$type<SyncPhase>().notNull(),
    startsFrom: timestamp("starts_from").notNull(),
    changesCursor: text("changes_cursor"),
    pageToken: text("page_token"),
    copiedMessages: integer("copied_messages").default(0).notNull(),
    totalMessages: integer("total_messages"),
    leaseHolder: text("lease_holder"),
    leaseExpiresAt: timestamp("lease_expires_at"),
    errorCode: text("error_code"),
    startedAt: timestamp("started_at"),
    readyAt: timestamp("ready_at"),
    finishedAt: timestamp("finished_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("sync_run_active_mailbox_idx")
      .on(table.mailboxId)
      .where(sql`${table.status} in ('pending', 'running')`),
    index("sync_run_mailbox_created_idx").on(table.mailboxId, table.createdAt),
  ]
)

export const insertMailboxSchema = createInsertSchema(mailbox, {
  name: z.string().trim(),
})
