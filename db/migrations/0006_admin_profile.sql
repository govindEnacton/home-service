CREATE TABLE "admin_profile" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"role" "user_role" DEFAULT 'admin' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_profile_admin_role" CHECK ("admin_profile"."role" = 'admin')
);
--> statement-breakpoint
ALTER TABLE "admin_profile" ADD CONSTRAINT "admin_profile_user_role_fk" FOREIGN KEY ("user_id","role") REFERENCES "public"."user"("id","role") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "admin_profile_single_admin" ON "admin_profile" USING btree ((true));--> statement-breakpoint
INSERT INTO "admin_profile" ("user_id", "role")
SELECT "id", "role" FROM "user" WHERE "role" = 'admin';
