import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import {
  FOLDER_ICONS,
  FOLDER_NAME_MAX_LENGTH,
  type FolderIcon,
} from "../lib/mail-folders"
import type { MailRule } from "../lib/mail-rules"
import { organization, user } from "./auth-schema"
import { mailbox } from "./mailbox-schema"

export const relayFolder = pgTable(
  "relay_folder",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    mailboxId: text("mailbox_id").references(() => mailbox.id, {
      onDelete: "cascade",
    }),
    name: text("name").notNull(),
    icon: text("icon").$type<FolderIcon>().notNull(),
    rules: jsonb("rules").$type<MailRule[]>().notNull(),
    matchesAnyRule: boolean("matches_any_rule").notNull(),
    skipsInbox: boolean("skips_inbox").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("relay_folder_owner_idx").on(table.userId, table.workspaceId),
    index("relay_folder_mailbox_idx").on(table.mailboxId),
  ]
)

export const insertRelayFolderSchema = createInsertSchema(relayFolder, {
  name: z.string().trim().min(1).max(FOLDER_NAME_MAX_LENGTH),
  icon: z.enum(FOLDER_ICONS),
})
