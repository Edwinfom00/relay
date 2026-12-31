ALTER TABLE "mailbox" ADD COLUMN "next_check_at" timestamp;--> statement-breakpoint
ALTER TABLE "mailbox" ADD COLUMN "mail_changed_at" timestamp;