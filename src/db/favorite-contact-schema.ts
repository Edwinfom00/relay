import { pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import { organization, user } from "./auth-schema"

export const CONTACT_NAME_MAX_LENGTH = 200

export const favoriteContact = pgTable(
  "favorite_contact",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    address: text("address").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.workspaceId, table.address] }),
  ]
)

export const insertFavoriteContactSchema = createInsertSchema(
  favoriteContact,
  {
    address: z.email().toLowerCase(),
    name: z
      .string()
      .trim()
      .transform((name) => name.slice(0, CONTACT_NAME_MAX_LENGTH)),
  }
)
