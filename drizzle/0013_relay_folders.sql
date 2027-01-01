CREATE TABLE "relay_folder" (
	"id" text PRIMARY KEY NOT NULL,
	"workspace_id" text NOT NULL,
	"user_id" text NOT NULL,
	"mailbox_id" text,
	"name" text NOT NULL,
	"icon" text NOT NULL,
	"rules" jsonb NOT NULL,
	"matches_any_rule" boolean NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "relay_folder" ADD CONSTRAINT "relay_folder_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relay_folder" ADD CONSTRAINT "relay_folder_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relay_folder" ADD CONSTRAINT "relay_folder_mailbox_id_mailbox_id_fk" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "relay_folder_owner_idx" ON "relay_folder" USING btree ("user_id","workspace_id");--> statement-breakpoint
CREATE INDEX "relay_folder_mailbox_idx" ON "relay_folder" USING btree ("mailbox_id");