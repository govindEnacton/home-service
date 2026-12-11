ALTER TYPE "public"."request_status" ADD VALUE 'expired';--> statement-breakpoint
ALTER TYPE "public"."request_status" ADD VALUE 'cancelled';--> statement-breakpoint
ALTER TYPE "public"."request_status" ADD VALUE 'in_progress';--> statement-breakpoint
ALTER TYPE "public"."request_status" ADD VALUE 'ended_early';--> statement-breakpoint
CREATE TABLE "category_suggestion" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider_id" uuid NOT NULL,
	"name" text NOT NULL,
	"approval" "approval_status" DEFAULT 'pending' NOT NULL,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"rejection_reason" text
);
--> statement-breakpoint
CREATE TABLE "notification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipient_id" uuid NOT NULL,
	"message" text NOT NULL,
	"request_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"read_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "visit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"provider_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"hold_until" timestamp with time zone NOT NULL,
	"confirmed_at" timestamp with time zone,
	"released_at" timestamp with time zone,
	"started_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"code_nonce" uuid,
	"code_expires_at" timestamp with time zone,
	"code_attempts" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "service_request" DROP CONSTRAINT "service_request_status_times";--> statement-breakpoint
ALTER TABLE "service_request" ADD COLUMN "closed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "service_request" ADD COLUMN "closed_by" uuid;--> statement-breakpoint
ALTER TABLE "service_request" ADD COLUMN "close_reason" text;--> statement-breakpoint
ALTER TABLE "category_suggestion" ADD CONSTRAINT "category_suggestion_provider_id_service_provider_user_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."service_provider"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category_suggestion" ADD CONSTRAINT "category_suggestion_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_recipient_id_user_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_request_id_service_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_request"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_request" ADD CONSTRAINT "service_request_id_provider_unique" UNIQUE("id","provider_id");--> statement-breakpoint
ALTER TABLE "visit" ADD CONSTRAINT "visit_request_provider_fk" FOREIGN KEY ("request_id","provider_id") REFERENCES "public"."service_request"("id","provider_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visit" ADD CONSTRAINT "visit_slot_fk" FOREIGN KEY ("provider_id","starts_at","ends_at") REFERENCES "public"."provider_availability"("provider_id","starts_at","ends_at") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "category_suggestion_provider_id_index" ON "category_suggestion" USING btree ("provider_id");--> statement-breakpoint
CREATE UNIQUE INDEX "category_suggestion_pending_unique" ON "category_suggestion" USING btree ("provider_id",lower("name")) WHERE "category_suggestion"."approval" = 'pending';--> statement-breakpoint
CREATE INDEX "notification_recipient_id_created_at_id_index" ON "notification" USING btree ("recipient_id","created_at","id");--> statement-breakpoint
CREATE UNIQUE INDEX "visit_active_slot_unique" ON "visit" USING btree ("provider_id","starts_at") WHERE "visit"."released_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "visit_active_request_unique" ON "visit" USING btree ("request_id") WHERE "visit"."released_at" is null;--> statement-breakpoint
CREATE INDEX "visit_hold_until_index" ON "visit" USING btree ("hold_until") WHERE "visit"."confirmed_at" is null and "visit"."released_at" is null;--> statement-breakpoint
ALTER TABLE "service_request" ADD CONSTRAINT "service_request_closed_by_user_id_fk" FOREIGN KEY ("closed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "service_request_response_deadline_index" ON "service_request" USING btree ("response_deadline") WHERE "service_request"."status" = 'pending';--> statement-breakpoint
ALTER TABLE "service_request" ADD CONSTRAINT "service_request_status_times" CHECK (
      ("service_request"."status" <> 'pending' or "service_request"."responded_at" is null)
      and ("service_request"."status" = 'completed') = ("service_request"."completed_at" is not null)
      and ("service_request"."responded_at" is null or "service_request"."responded_at" >= "service_request"."created_at")
      and ("service_request"."completed_at" is null or "service_request"."completed_at" >= "service_request"."responded_at")
    );--> statement-breakpoint
UPDATE "service_request" SET "response_deadline" = "created_at" + interval '24 hours'
WHERE "status" = 'pending' AND "response_deadline" IS NULL;
--> statement-breakpoint
INSERT INTO "visit" ("request_id", "provider_id", "starts_at", "ends_at", "hold_until", "confirmed_at", "ended_at")
SELECT "id", "provider_id", "scheduled_start_at", "scheduled_end_at", "scheduled_start_at", "responded_at", "completed_at"
FROM "service_request" WHERE "scheduled_start_at" IS NOT NULL AND "status" IN ('accepted', 'completed');
--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public".record_request_status_change() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  previous text;
  next_status text := NEW."status"::text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF next_status <> 'pending' THEN
      RAISE EXCEPTION 'New service requests must start pending' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;
  previous := OLD."status"::text;
  IF previous = next_status THEN
    RETURN NEW;
  END IF;

  IF previous = 'pending' AND next_status IN ('accepted', 'declined') THEN
    IF NEW."response_deadline" IS NOT NULL AND NEW."response_deadline" <= clock_timestamp() THEN
      RAISE EXCEPTION 'The provider response deadline has passed' USING ERRCODE = 'check_violation';
    END IF;
    NEW."responded_at" := clock_timestamp();
  ELSIF (previous = 'pending' AND next_status IN ('cancelled', 'expired'))
     OR (previous = 'accepted' AND next_status = 'cancelled')
     OR (previous = 'in_progress' AND next_status = 'ended_early') THEN
    NEW."closed_at" := clock_timestamp();
  ELSIF previous = 'accepted' AND next_status = 'in_progress' AND EXISTS (
    SELECT 1 FROM "visit" WHERE "request_id" = NEW."id" AND "released_at" IS NULL
      AND "confirmed_at" IS NOT NULL AND "started_at" IS NOT NULL
  ) THEN
    RETURN NEW;
  ELSIF previous = 'in_progress' AND next_status = 'completed' THEN
    NEW."completed_at" := clock_timestamp();
  ELSE
    RAISE EXCEPTION 'Invalid service request status transition from % to %', previous, next_status
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
