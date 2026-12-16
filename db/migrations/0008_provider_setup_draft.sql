CREATE TABLE "provider_setup_draft" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"revision" integer DEFAULT 0 NOT NULL,
	"phone" text,
	"service_ids" uuid[],
	"suggestion" text,
	"address" text,
	"postal_codes" text[]
);
--> statement-breakpoint
ALTER TABLE "provider_setup_draft" ADD CONSTRAINT "provider_setup_draft_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;