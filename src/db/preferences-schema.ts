import { pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import type { Locale } from "../lib/i18n/config"
import { organization, user } from "./auth-schema"

export const TIME_ZONE_MAX_LENGTH = 64

export const userPreference = pgTable("user_preference", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  locale: text("locale").$type<Locale>().notNull(),
  timeZone: text("time_zone").notNull(),
  lastWorkspaceId: text("last_workspace_id").references(() => organization.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const insertUserPreferenceSchema = createInsertSchema(userPreference, {
  timeZone: (schema) => schema.max(TIME_ZONE_MAX_LENGTH),
})
