CREATE TABLE "mail_signal" (
	"message_id" text PRIMARY KEY NOT NULL,
	"version" integer NOT NULL,
	"intent" text,
	"excerpt" text,
	"is_bulk" boolean,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reply_decision" (
	"user_id" text NOT NULL,
	"workspace_id" text NOT NULL,
	"mailbox_id" text NOT NULL,
	"provider_thread_id" text NOT NULL,
	"needs_reply" boolean NOT NULL,
	"covers_until" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "reply_decision_user_id_mailbox_id_provider_thread_id_pk" PRIMARY KEY("user_id","mailbox_id","provider_thread_id")
);
--> statement-breakpoint
ALTER TABLE "mail_signal" ADD CONSTRAINT "mail_signal_message_id_mail_message_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."mail_message"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reply_decision" ADD CONSTRAINT "reply_decision_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reply_decision" ADD CONSTRAINT "reply_decision_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reply_decision" ADD CONSTRAINT "reply_decision_mailbox_id_mailbox_id_fk" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reply_decision_mailbox_idx" ON "reply_decision" USING btree ("mailbox_id");