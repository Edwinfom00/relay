import {
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import type { MailProvider } from "../components/shared/mail-provider-icon"
import type { MailboxAction } from "../modules/accounts/constants"
import { organization, user } from "./auth-schema"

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
