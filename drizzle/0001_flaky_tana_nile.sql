CREATE TABLE "form" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"created_by_user_id" text NOT NULL,
	"session_id" text,
	"title" text NOT NULL,
	"description" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"google_form_id" text NOT NULL,
	"google_edit_url" text NOT NULL,
	"google_responder_url" text NOT NULL,
	"google_embed_url" text NOT NULL,
	"field_count" text DEFAULT '0' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "form_creation_session" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"user_id" text NOT NULL,
	"initial_prompt" text NOT NULL,
	"locale" text DEFAULT 'en' NOT NULL,
	"status" text DEFAULT 'clarifying' NOT NULL,
	"clarify_answers" jsonb,
	"plan" jsonb,
	"confirmed_plan" jsonb,
	"google_form_id" text,
	"google_edit_url" text,
	"google_responder_url" text,
	"google_embed_url" text,
	"google_drive_file_id" text,
	"form_id" text,
	"error_message" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "form" ADD CONSTRAINT "form_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form" ADD CONSTRAINT "form_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form" ADD CONSTRAINT "form_session_id_form_creation_session_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."form_creation_session"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_creation_session" ADD CONSTRAINT "form_creation_session_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_creation_session" ADD CONSTRAINT "form_creation_session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "form_organizationId_idx" ON "form" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "form_createdByUserId_idx" ON "form" USING btree ("created_by_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "form_googleFormId_uidx" ON "form" USING btree ("google_form_id");--> statement-breakpoint
CREATE INDEX "form_creation_session_org_idx" ON "form_creation_session" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "form_creation_session_user_idx" ON "form_creation_session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "form_creation_session_status_idx" ON "form_creation_session" USING btree ("status");