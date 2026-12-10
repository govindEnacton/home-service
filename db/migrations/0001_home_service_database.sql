CREATE TYPE "public"."recurrence_unit" AS ENUM('day', 'week', 'month');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('pending', 'accepted', 'declined', 'completed');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('customer', 'provider');--> statement-breakpoint
CREATE TABLE "customer_profile" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"role" "user_role" DEFAULT 'customer' NOT NULL,
	"address" text NOT NULL,
	CONSTRAINT "customer_profile_customer_role" CHECK ("customer_profile"."role" = 'customer'),
	CONSTRAINT "customer_profile_address_required" CHECK (btrim("customer_profile"."address") <> '')
);
--> statement-breakpoint
CREATE TABLE "provider_availability" (
	"provider_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	CONSTRAINT "provider_availability_provider_id_starts_at_ends_at_pk" PRIMARY KEY("provider_id","starts_at","ends_at"),
	CONSTRAINT "provider_availability_ordered_times" CHECK ("provider_availability"."starts_at" < "provider_availability"."ends_at")
);
--> statement-breakpoint
CREATE TABLE "provider_service" (
	"provider_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "provider_service_provider_id_service_id_pk" PRIMARY KEY("provider_id","service_id")
);
--> statement-breakpoint
CREATE TABLE "recurring_request" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"provider_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"description" text NOT NULL,
	"address" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone,
	"time_zone" text DEFAULT 'UTC' NOT NULL,
	"repeat_unit" "recurrence_unit" NOT NULL,
	"repeat_every" integer DEFAULT 1 NOT NULL,
	"duration_minutes" integer NOT NULL,
	CONSTRAINT "recurring_request_assignment_unique" UNIQUE("id","customer_id","provider_id","service_id"),
	CONSTRAINT "recurring_request_positive_interval" CHECK ("recurring_request"."repeat_every" > 0 and "recurring_request"."duration_minutes" > 0),
	CONSTRAINT "recurring_request_ordered_times" CHECK ("recurring_request"."ends_at" is null or "recurring_request"."starts_at" < "recurring_request"."ends_at"),
	CONSTRAINT "recurring_request_time_zone" CHECK (timezone("recurring_request"."time_zone", "recurring_request"."starts_at") is not null),
	CONSTRAINT "recurring_request_details_required" CHECK (btrim("recurring_request"."description") <> '' and btrim("recurring_request"."address") <> '')
);
--> statement-breakpoint
CREATE TABLE "service" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "service_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "service_feedback" (
	"request_id" uuid PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"request_status" "request_status" DEFAULT 'completed' NOT NULL,
	"rating" smallint NOT NULL,
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "service_feedback_completed_only" CHECK ("service_feedback"."request_status" = 'completed'),
	CONSTRAINT "service_feedback_rating_range" CHECK ("service_feedback"."rating" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "service_provider" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"role" "user_role" DEFAULT 'provider' NOT NULL,
	CONSTRAINT "service_provider_provider_role" CHECK ("service_provider"."role" = 'provider')
);
--> statement-breakpoint
CREATE TABLE "service_request" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"provider_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"recurring_request_id" uuid,
	"description" text NOT NULL,
	"address" text NOT NULL,
	"status" "request_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"responded_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"scheduled_start_at" timestamp with time zone,
	"scheduled_end_at" timestamp with time zone,
	CONSTRAINT "service_request_occurrence_unique" UNIQUE("recurring_request_id","scheduled_start_at"),
	CONSTRAINT "service_request_customer_status_unique" UNIQUE("id","customer_id","status"),
	CONSTRAINT "service_request_details_required" CHECK (btrim("service_request"."description") <> '' and btrim("service_request"."address") <> ''),
	CONSTRAINT "service_request_slot_pair" CHECK (("service_request"."scheduled_start_at" is null) = ("service_request"."scheduled_end_at" is null)),
	CONSTRAINT "service_request_recurrence_needs_slot" CHECK ("service_request"."recurring_request_id" is null or "service_request"."scheduled_start_at" is not null),
	CONSTRAINT "service_request_status_times" CHECK (
      ("service_request"."status" = 'pending') = ("service_request"."responded_at" is null)
      and ("service_request"."status" = 'completed') = ("service_request"."completed_at" is not null)
      and ("service_request"."responded_at" is null or "service_request"."responded_at" >= "service_request"."created_at")
      and ("service_request"."completed_at" is null or "service_request"."completed_at" >= "service_request"."responded_at")
    )
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" "user_role" DEFAULT 'customer' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_id_role_unique" UNIQUE("id","role");--> statement-breakpoint
ALTER TABLE "customer_profile" ADD CONSTRAINT "customer_profile_user_role_fk" FOREIGN KEY ("user_id","role") REFERENCES "public"."user"("id","role") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provider_availability" ADD CONSTRAINT "provider_availability_provider_id_service_provider_user_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."service_provider"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provider_service" ADD CONSTRAINT "provider_service_provider_id_service_provider_user_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."service_provider"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provider_service" ADD CONSTRAINT "provider_service_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."service"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recurring_request" ADD CONSTRAINT "recurring_request_customer_id_customer_profile_user_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer_profile"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recurring_request" ADD CONSTRAINT "recurring_request_provider_service_fk" FOREIGN KEY ("provider_id","service_id") REFERENCES "public"."provider_service"("provider_id","service_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_feedback" ADD CONSTRAINT "service_feedback_completed_request_fk" FOREIGN KEY ("request_id","customer_id","request_status") REFERENCES "public"."service_request"("id","customer_id","status") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_provider" ADD CONSTRAINT "service_provider_user_role_fk" FOREIGN KEY ("user_id","role") REFERENCES "public"."user"("id","role") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_request" ADD CONSTRAINT "service_request_customer_id_customer_profile_user_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer_profile"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_request" ADD CONSTRAINT "service_request_provider_service_fk" FOREIGN KEY ("provider_id","service_id") REFERENCES "public"."provider_service"("provider_id","service_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_request" ADD CONSTRAINT "service_request_availability_fk" FOREIGN KEY ("provider_id","scheduled_start_at","scheduled_end_at") REFERENCES "public"."provider_availability"("provider_id","starts_at","ends_at") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_request" ADD CONSTRAINT "service_request_recurrence_fk" FOREIGN KEY ("recurring_request_id","customer_id","provider_id","service_id") REFERENCES "public"."recurring_request"("id","customer_id","provider_id","service_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "provider_service_service_id_index" ON "provider_service" USING btree ("service_id");--> statement-breakpoint
CREATE INDEX "recurring_request_customer_id_index" ON "recurring_request" USING btree ("customer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "service_request_booked_slot_unique" ON "service_request" USING btree ("provider_id","scheduled_start_at") WHERE "service_request"."scheduled_start_at" is not null and "service_request"."status" in ('accepted', 'completed');--> statement-breakpoint
CREATE INDEX "service_request_customer_id_created_at_index" ON "service_request" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "service_request_provider_id_created_at_index" ON "service_request" USING btree ("provider_id","created_at");--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS "btree_gist";--> statement-breakpoint
ALTER TABLE "provider_availability"
  ADD CONSTRAINT "provider_availability_no_overlap"
  EXCLUDE USING gist (
    "provider_id" WITH =,
    tstzrange("starts_at", "ends_at", '[)') WITH &&
  );
--> statement-breakpoint
CREATE FUNCTION require_offered_service() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM "provider_service"
  WHERE "provider_id" = NEW."provider_id"
    AND "service_id" = NEW."service_id"
    AND "active"
  FOR SHARE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Provider must actively offer the requested service'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "service_request_requires_offering"
  BEFORE INSERT OR UPDATE OF "provider_id", "service_id" ON "service_request"
  FOR EACH ROW EXECUTE FUNCTION require_offered_service();
--> statement-breakpoint
CREATE TRIGGER "recurring_request_requires_offering"
  BEFORE INSERT OR UPDATE OF "provider_id", "service_id" ON "recurring_request"
  FOR EACH ROW EXECUTE FUNCTION require_offered_service();
--> statement-breakpoint
CREATE FUNCTION validate_occurrence_schedule() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM "recurring_request"
  WHERE "id" = NEW."recurring_request_id"
    AND NEW."scheduled_start_at" >= "starts_at"
    AND ("ends_at" IS NULL OR NEW."scheduled_start_at" < "ends_at")
    AND NEW."scheduled_end_at" - NEW."scheduled_start_at" = "duration_minutes" * interval '1 minute'
  FOR SHARE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Occurrence must fit the recurring request dates and duration'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "service_request_recurring_schedule"
  BEFORE INSERT OR UPDATE OF "recurring_request_id", "scheduled_start_at", "scheduled_end_at"
  ON "service_request"
  FOR EACH ROW WHEN (NEW."recurring_request_id" IS NOT NULL)
  EXECUTE FUNCTION validate_occurrence_schedule();
--> statement-breakpoint
CREATE FUNCTION record_request_status_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."status" = 'pending' AND NEW."status" IN ('accepted', 'declined') THEN
    NEW."responded_at" := COALESCE(NEW."responded_at", CURRENT_TIMESTAMP);
  ELSIF OLD."status" = 'accepted' AND NEW."status" = 'completed' THEN
    NEW."completed_at" := COALESCE(NEW."completed_at", CURRENT_TIMESTAMP);
  ELSE
    RAISE EXCEPTION 'Invalid service request status transition: % to %', OLD."status", NEW."status"
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "service_request_status_change"
  BEFORE UPDATE OF "status" ON "service_request"
  FOR EACH ROW WHEN (OLD."status" IS DISTINCT FROM NEW."status")
  EXECUTE FUNCTION record_request_status_change();
--> statement-breakpoint
INSERT INTO "service" ("name") VALUES ('Cleaning'), ('Plumbing');
