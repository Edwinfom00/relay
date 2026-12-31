CREATE TABLE "mail_folder" (
	"id" text PRIMARY KEY NOT NULL,
	"workspace_id" text NOT NULL,
	"mailbox_id" text NOT NULL,
	"provider_folder_id" text NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mail_message" (
	"id" text PRIMARY KEY NOT NULL,
	"workspace_id" text NOT NULL,
	"mailbox_id" text NOT NULL,
	"provider_message_id" text NOT NULL,
	"provider_thread_id" text NOT NULL,
	"internet_message_id" text,
	"detail" text NOT NULL,
	"subject" text NOT NULL,
	"snippet" text NOT NULL,
	"sender_name" text NOT NULL,
	"sender_address" text NOT NULL,
	"recipients" jsonb NOT NULL,
	"text_body" text,
	"attachments" jsonb,
	"is_unread" boolean NOT NULL,
	"is_starred" boolean NOT NULL,
	"received_at" timestamp NOT NULL,
	"synced_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mail_message_folder" (
	"message_id" text NOT NULL,
	"folder_id" text NOT NULL,
	CONSTRAINT "mail_message_folder_message_id_folder_id_pk" PRIMARY KEY("message_id","folder_id")
);
--> statement-breakpoint
CREATE TABLE "sync_run" (
	"id" text PRIMARY KEY NOT NULL,
	"workspace_id" text NOT NULL,
	"mailbox_id" text NOT NULL,
	"status" text NOT NULL,
	"phase" text NOT NULL,
	"starts_from" timestamp NOT NULL,
	"changes_cursor" text,
	"page_token" text,
	"copied_messages" integer DEFAULT 0 NOT NULL,
	"total_messages" integer,
	"lease_holder" text,
	"lease_expires_at" timestamp,
	"error_code" text,
	"started_at" timestamp,
	"ready_at" timestamp,
	"finished_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "mailbox" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "mailbox" ADD COLUMN "status" text DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "mailbox" ADD COLUMN "imports_older_mail" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "mailbox" ADD COLUMN "sync_cursor" text;--> statement-breakpoint
ALTER TABLE "mail_folder" ADD CONSTRAINT "mail_folder_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mail_folder" ADD CONSTRAINT "mail_folder_mailbox_id_mailbox_id_fk" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mail_message" ADD CONSTRAINT "mail_message_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mail_message" ADD CONSTRAINT "mail_message_mailbox_id_mailbox_id_fk" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mail_message_folder" ADD CONSTRAINT "mail_message_folder_message_id_mail_message_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."mail_message"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mail_message_folder" ADD CONSTRAINT "mail_message_folder_folder_id_mail_folder_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."mail_folder"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sync_run" ADD CONSTRAINT "sync_run_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sync_run" ADD CONSTRAINT "sync_run_mailbox_id_mailbox_id_fk" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "mail_folder_provider_idx" ON "mail_folder" USING btree ("mailbox_id","provider_folder_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mail_message_provider_idx" ON "mail_message" USING btree ("mailbox_id","provider_message_id");--> statement-breakpoint
CREATE INDEX "mail_message_received_idx" ON "mail_message" USING btree ("mailbox_id","received_at");--> statement-breakpoint
CREATE INDEX "mail_message_thread_idx" ON "mail_message" USING btree ("mailbox_id","provider_thread_id");--> statement-breakpoint
CREATE INDEX "mail_message_folder_folder_idx" ON "mail_message_folder" USING btree ("folder_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sync_run_active_mailbox_idx" ON "sync_run" USING btree ("mailbox_id") WHERE "sync_run"."status" in ('pending', 'running');--> statement-breakpoint
CREATE INDEX "sync_run_mailbox_created_idx" ON "sync_run" USING btree ("mailbox_id","created_at");