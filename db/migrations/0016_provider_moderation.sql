CREATE TABLE "provider_access_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider_id" uuid NOT NULL,
	"admin_id" uuid NOT NULL,
	"service_name" text,
	"enabled" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "provider_service" ADD COLUMN "disabled_by_admin_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "provider_disabled_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "provider_access_event" ADD CONSTRAINT "provider_access_event_provider_id_user_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provider_access_event" ADD CONSTRAINT "provider_access_event_admin_id_user_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "provider_access_event_provider_id_created_at_index" ON "provider_access_event" USING btree ("provider_id","created_at");