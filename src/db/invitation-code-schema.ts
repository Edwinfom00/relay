import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { invitation } from "./auth-schema"

export const invitationCode = pgTable("invitation_code", {
  invitationId: text("invitation_id")
    .primaryKey()
    .references(() => invitation.id, { onDelete: "cascade" }),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})
