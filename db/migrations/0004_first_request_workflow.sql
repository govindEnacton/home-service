CREATE TYPE "public"."approval_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
ALTER TYPE "public"."user_role" ADD VALUE 'admin';--> statement-breakpoint
CREATE TABLE "provider_service_area" (
	"provider_id" uuid NOT NULL,
	"postal_code" text NOT NULL,
	CONSTRAINT "provider_service_area_provider_id_postal_code_pk" PRIMARY KEY("provider_id","postal_code")
);
--> statement-breakpoint
ALTER TABLE "provider_service" ADD COLUMN "approval" "approval_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "provider_service" ADD COLUMN "reviewed_by" uuid;--> statement-breakpoint
ALTER TABLE "provider_service" ADD COLUMN "reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "provider_service" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "service_provider" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "service_provider" ADD COLUMN "approval" "approval_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "service_provider" ADD COLUMN "reviewed_by" uuid;--> statement-breakpoint
ALTER TABLE "service_provider" ADD COLUMN "reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "service_provider" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "service_request" ADD COLUMN "postal_code" text;--> statement-breakpoint
ALTER TABLE "service_request" ADD COLUMN "response_deadline" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "provider_service_area" ADD CONSTRAINT "provider_service_area_provider_id_service_provider_user_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."service_provider"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "provider_service_area_postal_code_index" ON "provider_service_area" USING btree ("postal_code");--> statement-breakpoint
ALTER TABLE "provider_service" ADD CONSTRAINT "provider_service_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_provider" ADD CONSTRAINT "service_provider_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
INSERT INTO "service" ("name") VALUES ('Carpentry') ON CONFLICT ("name") DO NOTHING;
