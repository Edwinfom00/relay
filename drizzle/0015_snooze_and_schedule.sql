CREATE TABLE "scheduled_mail" (
	"id" text PRIMARY KEY NOT NULL,
	"workspace_id" text NOT NULL,
	"user_id" text NOT NULL,
	"mailbox_id" text NOT NULL,
	"answered_id" text,
	"mode" text,
	"to" text[] NOT NULL,
	"cc" text[] NOT NULL,
	"bcc" text[] NOT NULL,
	"subject" text NOT NULL,
	"html" text NOT NULL,
	"quotes_original" boolean NOT NULL,
	"outgoing_html" text NOT NULL,
	"snippet" text NOT NULL,
	"sends_at" timestamp NOT NULL,
	"local_time" text NOT NULL,
	"time_zone" text NOT NULL,
	"status" text NOT NULL,
	"failure" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp NOT NULL,
	"started_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scheduled_mail_file" (
	"id" text PRIMARY KEY NOT NULL,
	"scheduled_mail_id" text NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"mime_type" text NOT NULL,
	"content_id" text,
	"size" integer NOT NULL,
	"data" "bytea" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "snoozed_thread" (
	"user_id" text NOT NULL,
	"workspace_id" text NOT NULL,
	"mailbox_id" text NOT NULL,
	"provider_thread_id" text NOT NULL,
	"wakes_at" timestamp NOT NULL,
	"announced_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "snoozed_thread_user_id_mailbox_id_provider_thread_id_pk" PRIMARY KEY("user_id","mailbox_id","provider_thread_id")
);
--> statement-breakpoint
ALTER TABLE "scheduled_mail" ADD CONSTRAINT "scheduled_mail_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_mail" ADD CONSTRAINT "scheduled_mail_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_mail" ADD CONSTRAINT "scheduled_mail_mailbox_id_mailbox_id_fk" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_mail" ADD CONSTRAINT "scheduled_mail_answered_id_mail_message_id_fk" FOREIGN KEY ("answered_id") REFERENCES "public"."mail_message"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_mail_file" ADD CONSTRAINT "scheduled_mail_file_scheduled_mail_id_scheduled_mail_id_fk" FOREIGN KEY ("scheduled_mail_id") REFERENCES "public"."scheduled_mail"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snoozed_thread" ADD CONSTRAINT "snoozed_thread_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snoozed_thread" ADD CONSTRAINT "snoozed_thread_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snoozed_thread" ADD CONSTRAINT "snoozed_thread_mailbox_id_mailbox_id_fk" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "scheduled_mail_user_idx" ON "scheduled_mail" USING btree ("user_id","sends_at");--> statement-breakpoint
CREATE INDEX "scheduled_mail_mailbox_idx" ON "scheduled_mail" USING btree ("mailbox_id");--> statement-breakpoint
CREATE INDEX "scheduled_mail_answered_idx" ON "scheduled_mail" USING btree ("answered_id");--> statement-breakpoint
CREATE INDEX "scheduled_mail_due_idx" ON "scheduled_mail" USING btree ("next_attempt_at") WHERE "scheduled_mail"."status" <> 'failed';--> statement-breakpoint
CREATE INDEX "scheduled_mail_file_mail_idx" ON "scheduled_mail_file" USING btree ("scheduled_mail_id","position");--> statement-breakpoint
CREATE INDEX "snoozed_thread_mailbox_idx" ON "snoozed_thread" USING btree ("mailbox_id","provider_thread_id");--> statement-breakpoint
CREATE INDEX "snoozed_thread_due_idx" ON "snoozed_thread" USING btree ("wakes_at") WHERE "snoozed_thread"."announced_at" is null;