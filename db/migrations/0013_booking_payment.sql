CREATE TYPE "public"."booking_payment_status" AS ENUM('creating', 'pending', 'paid', 'refund_pending', 'refunded', 'review');--> statement-breakpoint
CREATE TABLE "booking_payment" (
	"booking_id" uuid PRIMARY KEY NOT NULL,
	"amount" integer NOT NULL,
	"status" "booking_payment_status" DEFAULT 'creating' NOT NULL,
	"order_id" text,
	"payment_id" text,
	"refund_id" text,
	"next_check_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "booking_payment_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "booking_payment_payment_id_unique" UNIQUE("payment_id"),
	CONSTRAINT "booking_payment_refund_id_unique" UNIQUE("refund_id"),
	CONSTRAINT "booking_payment_positive_amount" CHECK ("booking_payment"."amount" > 0)
);
--> statement-breakpoint
ALTER TABLE "booking_payment" ADD CONSTRAINT "booking_payment_booking_id_slot_booking_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."slot_booking"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "booking_payment_status_next_check_at_index" ON "booking_payment" USING btree ("status","next_check_at");