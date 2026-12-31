import { pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import type { MailProvider } from "../components/shared/mail-provider-icon"
import type { OnboardingStep } from "../modules/onboarding/@types"
import { user } from "./auth-schema"
import { mailbox } from "./mailbox-schema"

export const MAIL_ADDRESS_MAX_LENGTH = 254

export const onboardingProgress = pgTable("onboarding_progress", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  currentStep: text("current_step").$type<OnboardingStep>().notNull(),
  mailAddress: text("mail_address"),
  mailProvider: text("mail_provider").$type<MailProvider>(),
  mailboxId: text("mailbox_id").references(() => mailbox.id, {
    onDelete: "set null",
  }),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const insertOnboardingProgressSchema = createInsertSchema(
  onboardingProgress,
  {
    mailAddress: z.string().trim().toLowerCase().max(MAIL_ADDRESS_MAX_LENGTH),
  }
)
