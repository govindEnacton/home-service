ALTER TABLE "service_package" ADD COLUMN "test_amount" integer;--> statement-breakpoint
UPDATE "service_package" SET "test_amount" = 29900;--> statement-breakpoint
ALTER TABLE "slot_booking" ADD COLUMN "package_slug" text;--> statement-breakpoint
ALTER TABLE "slot_booking" ADD COLUMN "quoted_amount" integer;--> statement-breakpoint
ALTER TABLE "slot_booking" ADD COLUMN "duration_minutes" integer;--> statement-breakpoint
UPDATE "slot_booking" AS b
SET "package_slug" = 'tap-repair', "duration_minutes" = 45,
    "quoted_amount" = coalesce((SELECT p."amount" FROM "booking_payment" AS p WHERE p."booking_id" = b."id"), 29900);--> statement-breakpoint
ALTER TABLE "slot_booking" ALTER COLUMN "package_slug" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "slot_booking" ALTER COLUMN "quoted_amount" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "slot_booking" ALTER COLUMN "duration_minutes" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "slot_booking" ADD CONSTRAINT "slot_booking_package_slug_service_package_slug_fk" FOREIGN KEY ("package_slug") REFERENCES "public"."service_package"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_package" ADD CONSTRAINT "service_package_positive_test_amount" CHECK ("service_package"."test_amount" > 0);--> statement-breakpoint
ALTER TABLE "slot_booking" ADD CONSTRAINT "slot_booking_positive_quote" CHECK ("slot_booking"."quoted_amount" > 0 and "slot_booking"."duration_minutes" > 0);
