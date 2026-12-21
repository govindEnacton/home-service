CREATE TABLE "slot_booking" (
	"id" uuid PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"postal_code" text NOT NULL,
	"address" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"response_deadline" timestamp with time zone NOT NULL,
	"request_id" uuid,
	"expired_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	CONSTRAINT "slot_booking_request_id_unique" UNIQUE("request_id")
);
--> statement-breakpoint
CREATE TABLE "slot_booking_offer" (
	"booking_id" uuid NOT NULL,
	"provider_id" uuid NOT NULL,
	"declined_at" timestamp with time zone,
	CONSTRAINT "slot_booking_offer_booking_id_provider_id_pk" PRIMARY KEY("booking_id","provider_id")
);
--> statement-breakpoint
ALTER TABLE "slot_booking" ADD CONSTRAINT "slot_booking_customer_id_customer_profile_user_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer_profile"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slot_booking" ADD CONSTRAINT "slot_booking_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."service"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slot_booking" ADD CONSTRAINT "slot_booking_request_id_service_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_request"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slot_booking_offer" ADD CONSTRAINT "slot_booking_offer_booking_id_slot_booking_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."slot_booking"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slot_booking_offer" ADD CONSTRAINT "slot_booking_offer_provider_id_service_provider_user_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."service_provider"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "slot_booking_customer_id_index" ON "slot_booking" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "slot_booking_response_deadline_index" ON "slot_booking" USING btree ("response_deadline") WHERE "slot_booking"."request_id" is null and "slot_booking"."expired_at" is null and "slot_booking"."cancelled_at" is null;--> statement-breakpoint
CREATE INDEX "slot_booking_offer_provider_id_index" ON "slot_booking_offer" USING btree ("provider_id");