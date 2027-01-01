import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import type { Locale } from "../lib/i18n/config"
import { session, user } from "./auth-schema"

export const PUSH_ENDPOINT_MAX_LENGTH = 2_000

export const PUSH_KEY_MAX_LENGTH = 200

export const pushSubscription = pgTable(
  "push_subscription",
  {
    sessionId: text("session_id")
      .primaryKey()
      .references(() => session.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    locale: text("locale").$type<Locale>().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("push_subscription_user_idx").on(table.userId)]
)

export const insertPushSubscriptionSchema = createInsertSchema(
  pushSubscription,
  {
    endpoint: (schema) => schema.min(1).max(PUSH_ENDPOINT_MAX_LENGTH),
    p256dh: (schema) => schema.min(1).max(PUSH_KEY_MAX_LENGTH),
    auth: (schema) => schema.min(1).max(PUSH_KEY_MAX_LENGTH),
  }
)
