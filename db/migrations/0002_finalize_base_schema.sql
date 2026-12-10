DO $$
BEGIN
  IF to_regclass('public.users') IS NOT NULL THEN
    LOCK TABLE "public"."users" IN ACCESS EXCLUSIVE MODE;
    IF EXISTS (SELECT 1 FROM "public"."users") THEN
      RAISE EXCEPTION 'Legacy users table contains data. Review its rows before removing it.';
    END IF;
    DROP TABLE "public"."users";
  END IF;
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public".record_request_status_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW."status" IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'New service requests must start pending'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF OLD."status" IS NOT DISTINCT FROM NEW."status" THEN
    RETURN NEW;
  END IF;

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
CREATE OR REPLACE TRIGGER "service_request_status_change"
  BEFORE INSERT OR UPDATE OF "status" ON "public"."service_request"
  FOR EACH ROW EXECUTE FUNCTION "public".record_request_status_change();
