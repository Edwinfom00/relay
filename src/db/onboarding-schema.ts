import { pgTable, text, timestamp } from "drizzle-orm/pg-core"
import type { OnboardingStep } from "../modules/onboarding/@types"
import { user } from "./auth-schema"

export const onboardingProgress = pgTable("onboarding_progress", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  currentStep: text("current_step").$type<OnboardingStep>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})
